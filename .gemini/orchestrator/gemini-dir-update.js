#!/usr/bin/env node
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const USAGE = `
Usage: gemini-dir-update.js [options] <source-path>

Updates or installs the .gemini platform directory in the current repository from
an up-to-date source location, performing all necessary migration and contract steps.

Arguments:
  <source-path>             Path to source .gemini directory or repository containing .gemini

Options:
  -s, --source <path>       Explicit path to source .gemini directory
  -t, --target <path>       Target repository root (default: current working directory)
      --skip-install        Skip dependency installation (npm ci && install-sdk)
      --skip-validation     Skip validation checks after installation
      --dry-run             Simulate updates without modifying files
  -h, --help                Show this help message

Examples:
  node .gemini/orchestrator/gemini-dir-update.js /path/to/canonical-repo/.gemini
  node .gemini/orchestrator/gemini-dir-update.js --source /path/to/canonical-repo
  ./gemini-dir-update.js /path/to/canonical-repo/.gemini
`.trim();

export const REQUIRED_MAKE_TARGETS = [
  "build",
  "unit",
  "acc",
  "test",
  "lint",
  "fmt",
];

export const OBSOLETE_TARGET_ARTIFACTS = [
  ".boilerplate-sync.json",
  "agent-scripts",
  "docs/development",
  "compile-docs.js",
  "docs/docs-compiled.json",
  "cleanup-data.js",
  "update-action-versions.sh",
  "update-modules.sh",
  "run-in-nix.sh",
  ".gemini/agents/quality_assurance.toml",
];

/**
 * Checks if a file or directory exists.
 * @param {string} p
 * @returns {Promise<boolean>}
 */
export async function pathExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch (err) {
    if (err.code === "ENOENT" || err.code === "ENOTDIR") {
      return false;
    }
    throw err;
  }
}

/**
 * Parses command-line arguments for gemini-dir-update.
 * @param {Array<string>} rawArgs
 * @returns {object} Parsed options
 */
export function parseArgs(rawArgs = []) {
  const options = {
    source: "",
    target: "",
    skipInstall: false,
    skipValidation: false,
    dryRun: false,
    help: false,
    error: null,
  };

  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];

    if (arg === "-h" || arg === "--help") {
      options.help = true;
      return options;
    }

    if (arg === "--skip-install") {
      options.skipInstall = true;
      continue;
    }

    if (arg === "--skip-validation") {
      options.skipValidation = true;
      continue;
    }

    if (arg === "--dry-run") {
      options.dryRun = true;
      continue;
    }

    if (
      arg === "-s" ||
      arg === "--source" ||
      arg.startsWith("-s=") ||
      arg.startsWith("--source=")
    ) {
      let val = "";
      if (arg.includes("=")) {
        val = arg.slice(arg.indexOf("=") + 1);
      } else if (i + 1 < rawArgs.length && !rawArgs[i + 1].startsWith("-")) {
        val = rawArgs[++i];
      }
      if (!val.trim()) {
        options.error = `Option '${arg}' requires a directory path.`;
        return options;
      }
      options.source = val.trim();
      continue;
    }

    if (
      arg === "-t" ||
      arg === "--target" ||
      arg.startsWith("-t=") ||
      arg.startsWith("--target=")
    ) {
      let val = "";
      if (arg.includes("=")) {
        val = arg.slice(arg.indexOf("=") + 1);
      } else if (i + 1 < rawArgs.length && !rawArgs[i + 1].startsWith("-")) {
        val = rawArgs[++i];
      }
      if (!val.trim()) {
        options.error = `Option '${arg}' requires a directory path.`;
        return options;
      }
      options.target = val.trim();
      continue;
    }

    if (arg.startsWith("-")) {
      options.error = `Unknown option: '${arg}'`;
      return options;
    }

    if (!options.source) {
      options.source = arg.trim();
    } else {
      options.error = `Unexpected positional argument: '${arg}'`;
      return options;
    }
  }

  if (!options.help && !options.source) {
    options.error = "Source .gemini directory path is required.";
  }

  return options;
}

/**
 * Resolves and validates the source .gemini directory.
 * @param {string} sourceInput
 * @returns {Promise<string>} Absolute path to valid source .gemini directory
 */
export async function resolveSourceGemini(sourceInput) {
  if (!sourceInput || !sourceInput.trim()) {
    throw new Error("Source .gemini directory path is required.");
  }

  const resolved = path.resolve(process.cwd(), sourceInput.trim());
  if (!(await pathExists(resolved))) {
    throw new Error(`Source path does not exist: '${resolved}'`);
  }

  const stat = await fs.stat(resolved);
  if (!stat.isDirectory()) {
    throw new Error(`Source path is not a directory: '${resolved}'`);
  }

  let targetDir = resolved;
  const subGemini = path.join(resolved, ".gemini");
  if (path.basename(resolved) !== ".gemini" && (await pathExists(subGemini))) {
    const subStat = await fs.stat(subGemini);
    if (subStat.isDirectory()) {
      targetDir = subGemini;
    }
  }

  // Verify that directory contains key platform files
  const keyFiles = ["package.json", "system.md"];
  for (const file of keyFiles) {
    const filePath = path.join(targetDir, file);
    if (!(await pathExists(filePath))) {
      throw new Error(
        `Source directory does not appear to be a valid .gemini directory: '${targetDir}'. Missing expected platform file: ${file}.`,
      );
    }
    const fileStat = await fs.stat(filePath);
    if (!fileStat.isFile()) {
      throw new Error(
        `Source directory does not appear to be a valid .gemini directory: '${targetDir}'. Expected '${file}' to be a regular file.`,
      );
    }
  }

  // Verify that directory contains expected platform subdirectories
  const keyDirs = ["orchestrator", "skills"];
  for (const dir of keyDirs) {
    const dirPath = path.join(targetDir, dir);
    if (!(await pathExists(dirPath))) {
      throw new Error(
        `Source directory does not appear to be a valid .gemini directory: '${targetDir}'. Missing expected platform directory: ${dir}.`,
      );
    }
    const dirStat = await fs.stat(dirPath);
    if (!dirStat.isDirectory()) {
      throw new Error(
        `Source directory does not appear to be a valid .gemini directory: '${targetDir}'. Expected '${dir}' to be a directory.`,
      );
    }
  }

  return targetDir;
}

/**
 * Resolves and validates the target repository root.
 * @param {string} [targetInput]
 * @returns {Promise<string>} Absolute path to target repository root
 */
export async function resolveTargetRoot(targetInput) {
  let defaultDir = process.env.INIT_CWD || process.cwd();
  if (!targetInput && path.basename(defaultDir) === ".gemini") {
    defaultDir = path.dirname(defaultDir);
  }
  const root = targetInput
    ? path.resolve(process.cwd(), targetInput.trim())
    : defaultDir;

  if (!(await pathExists(root))) {
    throw new Error(`Target repository root does not exist: '${root}'`);
  }

  const stat = await fs.stat(root);
  if (!stat.isDirectory()) {
    throw new Error(`Target repository root is not a directory: '${root}'`);
  }

  return root;
}

/**
 * Strips obsolete compile-docs.js invocations from a package.json test script,
 * preserving valid commands separated by &&, ||, or ;.
 * @param {string} scriptText
 * @returns {string}
 */
export function stripCompileDocsScript(scriptText) {
  if (!scriptText || !scriptText.includes("compile-docs.js")) {
    return scriptText;
  }
  const tokens = scriptText.split(/\s*(&&|\|\||;)\s*/);
  const remaining = [];
  for (let i = 0; i < tokens.length; i += 2) {
    const cmd = tokens[i].trim();
    const sep = tokens[i + 1];
    if (cmd && !/(?:^|\s|\/|\.)compile-docs\.js\b/.test(cmd)) {
      remaining.push({ cmd, sep });
    }
  }

  if (remaining.length === 0) {
    return "";
  }

  let result = "";
  for (let j = 0; j < remaining.length; j++) {
    const item = remaining[j];
    result += item.cmd;
    if (j < remaining.length - 1) {
      const separator = item.sep || "&&";
      result += ` ${separator} `;
    }
  }
  return result.trim();
}

/**
 * Removes obsolete boilerplate sync and legacy agent files from the target repository.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<string[]>} List of cleaned file/directory paths relative to target root
 */
export async function cleanObsoleteFiles(
  targetRoot,
  { dryRun = false, log = console.log } = {},
) {
  const cleaned = [];

  for (const relPath of OBSOLETE_TARGET_ARTIFACTS) {
    const fullPath = path.join(targetRoot, relPath);
    if (await pathExists(fullPath)) {
      cleaned.push(relPath);
      log(`🧹 [Clean] Removing obsolete artifact: ${relPath}`);
      if (!dryRun) {
        await fs.rm(fullPath, { recursive: true, force: true });
      }
    }
  }

  // Check target root package.json if it references compile-docs.js
  const pkgPath = path.join(targetRoot, "package.json");
  if (await pathExists(pkgPath)) {
    const rawPkg = await fs.readFile(pkgPath, "utf8");
    if (rawPkg.includes("compile-docs.js")) {
      let pkg;
      try {
        pkg = JSON.parse(rawPkg);
      } catch (err) {
        if (err instanceof SyntaxError) {
          log(
            `⚠️ [Clean] Warning: host package.json contains malformed JSON; skipping script modification`,
          );
          return cleaned;
        }
        throw err;
      }

      if (
        pkg &&
        pkg.scripts &&
        typeof pkg.scripts.test === "string" &&
        pkg.scripts.test.includes("compile-docs.js")
      ) {
        log(
          `🧹 [Clean] Stripping compile-docs.js from root package.json test script`,
        );
        cleaned.push("package.json:scripts.test");
        if (!dryRun) {
          const newTest = stripCompileDocsScript(pkg.scripts.test);
          if (!newTest) {
            delete pkg.scripts.test;
          } else {
            pkg.scripts.test = newTest;
          }
          await fs.writeFile(
            pkgPath,
            JSON.stringify(pkg, null, 2) + "\n",
            "utf8",
          );
        }
      }
    }
  }

  return cleaned;
}

/**
 * Copies source .gemini into target repository, excluding transient artifacts.
 * @param {string} sourceGemini
 * @param {string} targetGemini
 * @param {object} [options]
 * @returns {Promise<{copied: boolean}>}
 */
/**
 * Determines if a relative path inside .gemini is local or transient.
 * @param {string} relPath
 * @returns {boolean}
 */
export function isLocalOrExcluded(relPath) {
  if (!relPath || relPath === ".") {
    return false;
  }
  const parts = relPath.split(path.sep);
  const topDir = parts[0];
  const base = parts[parts.length - 1];
  return (
    topDir === "node_modules" ||
    topDir === "tmp" ||
    topDir === ".git" ||
    topDir === ".gemini" ||
    topDir.startsWith(".tmp-") ||
    base.endsWith(".log") ||
    base === ".env" ||
    relPath === ".env"
  );
}

/**
 * Recursively prunes stale entries from targetGemini that no longer exist in sourceGemini.
 * Preserves local and transient entries (node_modules, tmp, .git, .env, *.log, .tmp-*).
 * @param {string} sourceGemini
 * @param {string} currentDir
 * @param {string} [relPrefix='']
 * @param {object} [options]
 */
export async function pruneStaleEntries(
  sourceGemini,
  currentDir,
  relPrefix = "",
  { dryRun = false, log = console.log } = {},
) {
  let entries;
  try {
    entries = await fs.readdir(currentDir, { withFileTypes: true });
  } catch (err) {
    if (err.code === "ENOENT" || err.code === "ENOTDIR") {
      return;
    }
    throw err;
  }

  for (const entry of entries) {
    const entryRelPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (isLocalOrExcluded(entryRelPath)) {
      continue;
    }

    const targetEntryPath = path.join(currentDir, entry.name);
    const sourceEntryPath = path.join(sourceGemini, entryRelPath);

    let sourceStat = null;
    let sourceExists;
    try {
      sourceStat = await fs.stat(sourceEntryPath);
      sourceExists = true;
    } catch (err) {
      if (err.code === "ENOENT" || err.code === "ENOTDIR") {
        sourceExists = false;
      } else {
        throw err;
      }
    }

    if (!sourceExists) {
      log(`🗑️ [Sync] Pruning stale platform entry: ${entryRelPath}`);
      if (!dryRun) {
        await fs.rm(targetEntryPath, { recursive: true, force: true });
      }
    } else if (entry.isDirectory()) {
      if (sourceStat.isDirectory()) {
        await pruneStaleEntries(sourceGemini, targetEntryPath, entryRelPath, {
          dryRun,
          log,
        });
      } else {
        log(
          `🗑️ [Sync] Pruning stale directory replaced by file: ${entryRelPath}`,
        );
        if (!dryRun) {
          await fs.rm(targetEntryPath, { recursive: true, force: true });
        }
      }
    } else if (sourceStat.isDirectory()) {
      log(
        `🗑️ [Sync] Pruning stale file replaced by directory: ${entryRelPath}`,
      );
      if (!dryRun) {
        await fs.rm(targetEntryPath, { recursive: true, force: true });
      }
    }
  }
}

/**
 * Copies source .gemini directory into target .gemini directory,
 * pruning stale entries, preserving local target .env, and excluding transient files.
 * @param {string} sourceGemini
 * @param {string} targetGemini
 * @param {object} [options]
 * @returns {Promise<{copied: boolean}>}
 */
export async function copyGeminiDir(
  sourceGemini,
  targetGemini,
  { dryRun = false, log = console.log } = {},
) {
  const realSource = await fs.realpath(sourceGemini).catch(() => sourceGemini);
  let realTarget = targetGemini;
  if (await pathExists(targetGemini)) {
    realTarget = await fs.realpath(targetGemini).catch(() => targetGemini);
  }

  if (realSource === realTarget) {
    throw new Error(
      `Source and target .gemini directories are identical: '${realSource}'. Cannot overwrite self.`,
    );
  }

  log(
    `📦 [Sync] Copying platform files from ${sourceGemini} to ${targetGemini}...`,
  );

  if (!dryRun) {
    // Preserve local target .env over source defaults
    const targetEnvPath = path.join(targetGemini, ".env");
    let savedEnv = null;
    try {
      savedEnv = await fs.readFile(targetEnvPath, "utf8");
    } catch {
      // ignore read failure if file does not exist
    }

    // Ensure target parent directory exists
    await fs.mkdir(targetGemini, { recursive: true });

    await fs.cp(sourceGemini, targetGemini, {
      recursive: true,
      force: true,
      filter: (src) => {
        const relPath = path.relative(sourceGemini, src);
        if (!relPath || relPath === ".") {
          return true;
        }
        return !isLocalOrExcluded(relPath);
      },
    });

    // Prune stale platform code from target only after copy succeeds
    if (await pathExists(targetGemini)) {
      await pruneStaleEntries(sourceGemini, targetGemini, "", {
        dryRun: false,
        log,
      });
    }

    // Preserve local target .env over source defaults
    if (savedEnv !== null) {
      await fs.writeFile(targetEnvPath, savedEnv, "utf8");
    }
  } else if (await pathExists(targetGemini)) {
    await pruneStaleEntries(sourceGemini, targetGemini, "", {
      dryRun: true,
      log,
    });
  }

  return { copied: true };
}

/**
 * Ensures required rules are present in target .gitignore.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<{updated: boolean, added: string[]}>}
 */
export async function ensureGitIgnore(
  targetRoot,
  { dryRun = false, log = console.log } = {},
) {
  const gitignorePath = path.join(targetRoot, ".gitignore");
  let content = "";
  if (await pathExists(gitignorePath)) {
    content = await fs.readFile(gitignorePath, "utf8");
  }

  const lines = content.split("\n").map((l) => l.trim());
  const added = [];

  const hasPlansCurrent = lines.some((l) => {
    const norm = l.startsWith("/") ? l.slice(1) : l;
    return (
      norm === "plans/current.md" ||
      norm === "plans/*" ||
      norm === "plans" ||
      norm === "plans/"
    );
  });
  if (!hasPlansCurrent) {
    added.push("plans/current.md");
  }

  const hasGeminiTmp = lines.some((l) => {
    const norm = l.startsWith("/") ? l.slice(1) : l;
    return (
      norm === ".gemini/tmp" ||
      norm === ".gemini/tmp/" ||
      norm === ".gemini/tmp/*"
    );
  });
  if (!hasGeminiTmp) {
    added.push(".gemini/tmp");
  }

  if (added.length > 0) {
    log(`📝 [GitIgnore] Adding missing ignore rules: ${added.join(", ")}`);
    if (!dryRun) {
      let newContent = content.trimEnd();
      if (!newContent.trim()) {
        newContent = "";
      }
      const prefix = newContent ? "\n\n" : "";
      newContent =
        (newContent ? newContent + prefix : "") +
        "# Gemini Platform\n" +
        added.join("\n") +
        "\n";
      await fs.writeFile(gitignorePath, newContent, "utf8");
    }
    return { updated: true, added };
  }

  return { updated: false, added: [] };
}

/**
 * Ensures plans directory exists in target repository.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<{created: boolean}>}
 */
export async function ensurePlansDir(
  targetRoot,
  { dryRun = false, log = console.log } = {},
) {
  const plansPath = path.join(targetRoot, "plans");
  if (await pathExists(plansPath)) {
    const st = await fs.stat(plansPath);
    if (!st.isDirectory()) {
      throw new Error(
        `Target path '${plansPath}' exists but is not a directory.`,
      );
    }
    return { created: false };
  }

  log(`📁 [Plans] Creating plans directory: ${plansPath}`);
  if (!dryRun) {
    await fs.mkdir(plansPath, { recursive: true });
  }
  return { created: true };
}

/**
 * Validates and remediates missing standard targets in GNUmakefile / Makefile.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<{file: string, addedTargets: string[]}>}
 */
export async function ensureMakefileTargets(
  targetRoot,
  { dryRun = false, log = console.log } = {},
) {
  const gnuMakePath = path.join(targetRoot, "GNUmakefile");
  const stdMakePath = path.join(targetRoot, "Makefile");

  let makefilePath = gnuMakePath;
  let content;

  if (await pathExists(gnuMakePath)) {
    makefilePath = gnuMakePath;
    content = await fs.readFile(gnuMakePath, "utf8");
  } else if (await pathExists(stdMakePath)) {
    makefilePath = stdMakePath;
    content = await fs.readFile(stdMakePath, "utf8");
  } else {
    // Neither exists: create a minimal standard GNUmakefile
    log(`🔨 [Makefile] No Makefile found; creating standard GNUmakefile`);
    content = "SHELL := /bin/bash\n\n";
  }

  // Parse existing target declarations matching unindented "^<target>:" lines
  const targetRegex = /^([a-zA-Z0-9_-]+(?:[ \t]+[a-zA-Z0-9_-]+)*):/gm;
  const existingTargets = new Set();
  let match;
  while ((match = targetRegex.exec(content)) !== null) {
    const targets = match[1].split(/\s+/).filter(Boolean);
    for (const t of targets) {
      existingTargets.add(t);
    }
  }

  const missingTargets = REQUIRED_MAKE_TARGETS.filter(
    (t) => !existingTargets.has(t),
  );

  if (missingTargets.length > 0) {
    log(
      `🔨 [Makefile] Adding missing standard target(s): ${missingTargets.join(", ")}`,
    );
    if (!dryRun) {
      let appendBlock =
        "\n# --- Standard targets added by gemini-dir-update ---\n";

      for (const target of missingTargets) {
        switch (target) {
          case "unit":
            appendBlock += "unit:\n\t@$(MAKE) test\n\n";
            break;
          case "acc":
            appendBlock +=
              'acc:\n\t@echo "Error: make acc target not configured" && exit 1\n\n';
            break;
          case "test":
            appendBlock +=
              'test:\n\t@echo "Error: make test target not configured" && exit 1\n\n';
            break;
          case "lint":
            appendBlock +=
              'lint:\n\t@echo "Error: make lint target not configured" && exit 1\n\n';
            break;
          case "fmt":
            appendBlock +=
              'fmt:\n\t@echo "Error: make fmt target not configured" && exit 1\n\n';
            break;
          case "build":
            appendBlock +=
              'build:\n\t@echo "Error: make build target not configured" && exit 1\n\n';
            break;
          default:
            appendBlock += `${target}:\n\t@true\n\n`;
            break;
        }
      }

      appendBlock += `.PHONY: ${missingTargets.join(" ")}\n`;

      let updatedContent = content;
      if (updatedContent && !updatedContent.endsWith("\n")) {
        updatedContent += "\n";
      }
      updatedContent += appendBlock;

      await fs.writeFile(makefilePath, updatedContent, "utf8");
    }
  }

  return {
    file: path.basename(makefilePath),
    addedTargets: missingTargets,
  };
}

/**
 * Ensures root executable script gemini-dir-update.js exists and delegates to .gemini.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<{created: boolean}>}
 */
export async function ensureRootWrapper(
  targetRoot,
  { dryRun = false, log = console.log } = {},
) {
  const rootScriptPath = path.join(targetRoot, "gemini-dir-update.js");
  const wrapperContent = `#!/usr/bin/env node
import('./.gemini/orchestrator/gemini-dir-update.js')
  .then((m) => m.main())
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
`;

  let needsWrite = true;
  if (await pathExists(rootScriptPath)) {
    try {
      const existing = await fs.readFile(rootScriptPath, "utf8");
      if (existing.trim() === wrapperContent.trim()) {
        needsWrite = false;
      }
    } catch {
      // rewrite on read error
    }
  }

  if (needsWrite) {
    log(`🚀 [Wrapper] Provisioning root entrypoint: gemini-dir-update.js`);
    if (!dryRun) {
      await fs.writeFile(rootScriptPath, wrapperContent, {
        encoding: "utf8",
        mode: 0o755,
      });
      await fs.chmod(rootScriptPath, 0o755);
    }
    return { created: true };
  }

  // Ensure executable permissions even when file content already matches
  if (!dryRun) {
    await fs.chmod(rootScriptPath, 0o755);
  }

  return { created: false };
}

/**
 * Installs dependencies inside target .gemini directory.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<{success: boolean}>}
 */
export async function runInstallDependencies(
  targetRoot,
  { dryRun = false, log = console.log, runCmd = execFileAsync } = {},
) {
  if (dryRun) {
    log(`⏩ [Install] Dry run: skipping npm ci and install-sdk.js`);
    return { success: true };
  }

  const targetGemini = path.join(targetRoot, ".gemini");
  log(`📦 [Install] Installing .gemini dependencies (npm ci)...`);

  try {
    await runCmd("npm", ["--prefix", targetGemini, "ci"], {
      cwd: targetRoot,
      maxBuffer: 5 * 1024 * 1024,
    });
  } catch (err) {
    throw new Error(
      `Failed to install .gemini dependencies: ${err.stderr || err.message}`,
      { cause: err },
    );
  }

  const sdkInstaller = path.join(
    targetGemini,
    "orchestrator",
    "install-sdk.js",
  );
  if (await pathExists(sdkInstaller)) {
    log(`🤖 [Install] Installing and building Gemini SDK...`);
    try {
      await runCmd(process.execPath, [sdkInstaller], {
        cwd: targetRoot,
        maxBuffer: 5 * 1024 * 1024,
      });
    } catch (err) {
      throw new Error(
        `Failed to execute install-sdk.js: ${err.stderr || err.message}`,
        { cause: err },
      );
    }
  }

  return { success: true };
}

/**
 * Formats .gemini files using Prettier to ensure formatting compliance.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<{success: boolean, skipped?: boolean}>}
 */
export async function formatGeminiFiles(
  targetRoot,
  { dryRun = false, log = console.log, runCmd = execFileAsync } = {},
) {
  if (dryRun) {
    log(`⏩ [Format] Dry run: skipping Prettier formatting`);
    return { success: true, skipped: true };
  }

  const formatTargets = [".gemini/**"];
  if (await pathExists(path.join(targetRoot, "gemini-dir-update.js"))) {
    formatTargets.push("gemini-dir-update.js");
  }

  const localPrettierDir = path.join(
    targetRoot,
    ".gemini",
    "node_modules",
    "prettier",
  );
  if (runCmd === execFileAsync && !(await pathExists(localPrettierDir))) {
    const errMsg = `Local Prettier installation not found at '${localPrettierDir}'. Ensure dependencies are installed before formatting.`;
    log(`❌ [Format] ${errMsg}`);
    throw new Error(errMsg);
  }

  log(
    `💅 [Format] Formatting platform files (npx --no-install --prefix .gemini prettier ${formatTargets.join(" ")} --write)...`,
  );
  try {
    await runCmd(
      "npx",
      [
        "--no-install",
        "--prefix",
        ".gemini",
        "prettier",
        ...formatTargets,
        "--write",
        "--ignore-unknown",
      ],
      {
        cwd: targetRoot,
        maxBuffer: 5 * 1024 * 1024,
      },
    );
  } catch (err) {
    log(`❌ [Format] Prettier formatting failed: ${err.stderr || err.message}`);
    throw new Error(
      `Prettier formatting failed on platform files: ${err.message}`,
      { cause: err },
    );
  }

  return { success: true, skipped: false };
}

/**
 * Runs code-validation pipeline in target repository.
 * @param {string} targetRoot
 * @param {object} [options]
 * @returns {Promise<{success: boolean}>}
 */
export async function runValidation(
  targetRoot,
  { dryRun = false, log = console.log, runCmd = execFileAsync } = {},
) {
  if (dryRun) {
    log(`⏩ [Validation] Dry run: skipping validation checks`);
    return { success: true, skipped: true, reason: "dry-run" };
  }

  const validateScript = path.join(
    targetRoot,
    ".gemini",
    "skills",
    "code-validation",
    "scripts",
    "validate.js",
  );
  if (!(await pathExists(validateScript))) {
    log(
      `❌ [Validation] Error: required code-validation script not found: ${validateScript}`,
    );
    throw new Error(
      `Platform validation failed: missing code-validation script at '${validateScript}'`,
    );
  }

  log(`🔍 [Validation] Running platform validation pipeline...`);
  try {
    await runCmd(
      process.execPath,
      [validateScript, "--lint-mode", "all", "--test-mode", "agent-scripts"],
      {
        cwd: targetRoot,
        maxBuffer: 20 * 1024 * 1024,
      },
    );
  } catch (err) {
    const isFormatFailure =
      /prettier|lint-format|code style issues|run prettier/i.test(
        `${err.message} ${err.stderr || ""} ${err.stdout || ""}`,
      );
    if (!isFormatFailure) {
      const errDetails =
        [err.stderr, err.stdout].filter(Boolean).join("\n") || err.message;
      log(`❌ [Validation] Error: platform validation failed: ${errDetails}`);
      throw new Error(
        `Platform validation failed after update: ${errDetails}`,
        { cause: err },
      );
    }

    log(
      `⚠️ [Validation] Platform validation encountered formatting errors (${err.message}); attempting Prettier format auto-remediation...`,
    );
    try {
      await formatGeminiFiles(targetRoot, { dryRun, log, runCmd });
      await runCmd(
        process.execPath,
        [validateScript, "--lint-mode", "all", "--test-mode", "agent-scripts"],
        {
          cwd: targetRoot,
          maxBuffer: 20 * 1024 * 1024,
        },
      );
    } catch (retryErr) {
      const retryDetails =
        [retryErr.stderr, retryErr.stdout].filter(Boolean).join("\n") ||
        retryErr.message;
      log(`❌ [Validation] Error: platform validation failed: ${retryDetails}`);
      throw new Error(
        `Platform validation failed after update: ${retryDetails}`,
        { cause: retryErr },
      );
    }
  }

  return { success: true, skipped: false };
}

/**
 * Main orchestration function for updating or installing .gemini platform.
 * @param {object} options
 * @param {object} [deps] - Dependency injection for testing
 * @returns {Promise<{success: boolean, summary: object}>}
 */
export async function updateGemini(options, deps = {}) {
  const log = deps.log || console.log;
  const runCmd = deps.runCmd || execFileAsync;

  const targetRoot = await resolveTargetRoot(options.target);
  const sourceGemini = await resolveSourceGemini(options.source);
  const targetGemini = path.join(targetRoot, ".gemini");

  // Verify source and target .gemini directories are not identical before any mutations
  const realSource = await fs.realpath(sourceGemini).catch(() => sourceGemini);
  let realTarget = targetGemini;
  if (await pathExists(targetGemini)) {
    realTarget = await fs.realpath(targetGemini).catch(() => targetGemini);
  }

  if (realSource === realTarget) {
    throw new Error(
      `Source and target .gemini directories are identical: '${realSource}'. Cannot overwrite self.`,
    );
  }

  log(`🏁 Starting Gemini platform update/install...`);
  log(`   Source: ${sourceGemini}`);
  log(`   Target: ${targetRoot}`);
  if (options.dryRun) {
    log(`   Mode:   DRY RUN (no disk modifications)`);
  }

  // 1. Overwrite .gemini directory with source platform
  await copyGeminiDir(sourceGemini, targetGemini, {
    dryRun: options.dryRun,
    log,
  });

  // 2. Clean obsolete artifacts from target only after copy succeeds
  const cleaned = await cleanObsoleteFiles(targetRoot, {
    dryRun: options.dryRun,
    log,
  });

  // 3. Ensure .gitignore rules
  const gitignoreRes = await ensureGitIgnore(targetRoot, {
    dryRun: options.dryRun,
    log,
  });

  // 4. Ensure plans directory
  const plansRes = await ensurePlansDir(targetRoot, {
    dryRun: options.dryRun,
    log,
  });

  // 5. Ensure GNUmakefile / Makefile targets
  const makefileRes = await ensureMakefileTargets(targetRoot, {
    dryRun: options.dryRun,
    log,
  });

  // 6. Ensure root wrapper script
  const wrapperRes = await ensureRootWrapper(targetRoot, {
    dryRun: options.dryRun,
    log,
  });

  // 7. Install dependencies
  if (!options.skipInstall) {
    await runInstallDependencies(targetRoot, {
      dryRun: options.dryRun,
      log,
      runCmd,
    });
  } else {
    log(`⏩ [Install] Skipped via --skip-install flag`);
  }

  // 8. Format .gemini files
  await formatGeminiFiles(targetRoot, { dryRun: options.dryRun, log, runCmd });

  // 9. Validate installation
  let validationRes = { success: true, skipped: true, reason: "flag" };
  if (!options.skipValidation) {
    validationRes = await runValidation(targetRoot, {
      dryRun: options.dryRun,
      log,
      runCmd,
    });
  } else {
    log(`⏩ [Validation] Skipped via --skip-validation flag`);
  }

  log(`✅ Gemini platform update/installation completed successfully!`);

  return {
    success: true,
    summary: {
      source: sourceGemini,
      target: targetRoot,
      cleaned,
      gitignoreUpdated: gitignoreRes.updated,
      plansCreated: plansRes.created,
      makefileTargetsAdded: makefileRes.addedTargets,
      wrapperCreated: wrapperRes.created,
      validationSkipped: validationRes.skipped,
    },
  };
}

/**
 * CLI Entrypoint.
 */
export async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    console.log(USAGE);
    process.exit(0);
  }

  if (options.error) {
    console.error(`❌ Error: ${options.error}\n\n${USAGE}`);
    process.exit(1);
  }

  try {
    await updateGemini(options);
    process.exit(0);
  } catch (err) {
    console.error(`❌ Update failed: ${err.message}`);
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
) {
  main().catch(console.error);
}
