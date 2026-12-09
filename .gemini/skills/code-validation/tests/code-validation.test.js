import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  parseFormatArgs,
  runFormat,
  SUPPORTED_TARGETS,
} from "../scripts/format.js";
import {
  discoverFmtPrerequisites,
  discoverLintPrerequisites,
  parseLintArgs,
  runLint,
  SUPPORTED_MODES as LINT_MODES,
} from "../scripts/lint.js";
import { parseReviewArgs, runReview } from "../scripts/review.js";
import {
  parseTestArgs,
  runTest,
  SUPPORTED_MODES as TEST_MODES,
} from "../scripts/test.js";
import { getRepoRoot, runCommand } from "../scripts/utils.js";
import {
  formatSummary,
  parseValidateArgs,
  runValidate,
} from "../scripts/validate.js";
import { parseOrchestratorArgs } from "../../../orchestrator/orchestrator.js";

test("code-validation skill - utils.js", async (t) => {
  await t.test(
    "getRepoRoot resolves repository root containing .git",
    async () => {
      const root = await getRepoRoot();
      assert.ok(typeof root === "string" && root.length > 0);
      const gitStat = await fs.stat(path.join(root, ".git"));
      assert.ok(gitStat.isDirectory() || gitStat.isFile());
    },
  );

  await t.test(
    "runCommand executes command with stdio pipe and returns stdout",
    async () => {
      const res = await runCommand(
        "node",
        ["-e", 'process.stdout.write("hello world")'],
        {
          stdio: "pipe",
        },
      );
      assert.strictEqual(res.success, true);
      assert.strictEqual(res.code, 0);
      assert.strictEqual(res.stdout, "hello world");
    },
  );

  await t.test(
    "runCommand captures output when stdio is specified as an array",
    async () => {
      const res = await runCommand(
        "node",
        ["-e", 'process.stdout.write("out"); process.stderr.write("err")'],
        {
          stdio: ["ignore", "pipe", "pipe"],
        },
      );
      assert.strictEqual(res.success, true);
      assert.strictEqual(res.code, 0);
      assert.strictEqual(res.stdout, "out");
      assert.strictEqual(res.stderr, "err");
    },
  );

  await t.test(
    "runCommand handles non-zero exit codes gracefully without throwing",
    async () => {
      const res = await runCommand("node", ["-e", "process.exit(42)"], {
        stdio: "pipe",
      });
      assert.strictEqual(res.success, false);
      assert.strictEqual(res.code, 42);
    },
  );

  await t.test(
    "runCommand handles spawn error on non-existent command",
    async () => {
      const res = await runCommand("non_existent_command_123456789", [], {
        stdio: "pipe",
      });
      assert.strictEqual(res.success, false);
      assert.strictEqual(res.code, 1);
      assert.ok(res.stderr.length > 0);
    },
  );

  await t.test(
    "runCommand sets NO_COLOR to 1 even when empty string is provided",
    async () => {
      const origNoColor = process.env.NO_COLOR;
      process.env.NO_COLOR = "";
      try {
        const res = await runCommand(
          "node",
          ["-e", 'process.stdout.write(process.env.NO_COLOR || "")'],
          {
            stdio: "pipe",
          },
        );
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.stdout, "1");
      } finally {
        if (origNoColor === undefined) {
          delete process.env.NO_COLOR;
        } else {
          process.env.NO_COLOR = origNoColor;
        }
      }
    },
  );
});

test("code-validation skill - parseLintArgs", async (t) => {
  await t.test("defaults to all mode without fix", () => {
    const res = parseLintArgs([]);
    assert.strictEqual(res.mode, "all");
    assert.strictEqual(res.fix, false);
  });

  await t.test("handles help flags", () => {
    assert.deepStrictEqual(parseLintArgs(["-h"]), { help: true });
    assert.deepStrictEqual(parseLintArgs(["--help"]), { help: true });
  });

  await t.test("parses positional mode argument", () => {
    const res = parseLintArgs(["eslint"]);
    assert.strictEqual(res.mode, "eslint");
    assert.strictEqual(res.fix, false);
  });

  await t.test("parses -f and --fix flags", () => {
    const res1 = parseLintArgs(["-f"]);
    assert.strictEqual(res1.fix, true);
    assert.strictEqual(res1.mode, "all");

    const res2 = parseLintArgs(["shfmt", "--fix"]);
    assert.strictEqual(res2.mode, "shfmt");
    assert.strictEqual(res2.fix, true);
  });

  await t.test("parses -m and --mode flags", () => {
    const res1 = parseLintArgs(["-m", "golangci-lint"]);
    assert.strictEqual(res1.mode, "golangci-lint");

    const res2 = parseLintArgs(["--mode", "cspell"]);
    assert.strictEqual(res2.mode, "cspell");

    const res3 = parseLintArgs(["--mode=prettier"]);
    assert.strictEqual(res3.mode, "prettier");
  });

  await t.test("returns error for missing --mode value", () => {
    const res = parseLintArgs(["-m"]);
    assert.ok(res.error?.includes("requires a value"));
  });

  await t.test(
    "returns error when flag immediately follows -m or --mode",
    () => {
      const res1 = parseLintArgs(["-m", "--fix"]);
      assert.ok(res1.error?.includes("requires a value"));
      const res2 = parseLintArgs(["--mode", "-f"]);
      assert.ok(res2.error?.includes("requires a value"));
    },
  );

  await t.test("returns error for unsupported mode", () => {
    const res = parseLintArgs(["invalid-mode"]);
    assert.ok(res.error?.includes("Unknown lint mode"));
  });

  await t.test("all supported modes are accepted", () => {
    for (const mode of LINT_MODES) {
      const res = parseLintArgs([mode]);
      assert.strictEqual(res.mode, mode);
    }
  });

  await t.test("returns error for unknown options", () => {
    const res = parseLintArgs(["--unknown-flag"]);
    assert.ok(res.error?.includes("Unknown option"));
  });
});

test("code-validation skill - parseTestArgs", async (t) => {
  await t.test("defaults to unit mode", () => {
    const res = parseTestArgs([]);
    assert.strictEqual(res.mode, "unit");
  });

  await t.test("handles help flags", () => {
    assert.deepStrictEqual(parseTestArgs(["-h"]), { help: true });
    assert.deepStrictEqual(parseTestArgs(["--help"]), { help: true });
  });

  await t.test("parses positional mode argument", () => {
    const res = parseTestArgs(["all"]);
    assert.strictEqual(res.mode, "all");
  });

  await t.test("parses -m and --mode flags", () => {
    const res1 = parseTestArgs(["-m", "workflow-scripts"]);
    assert.strictEqual(res1.mode, "workflow-scripts");

    const res2 = parseTestArgs(["--mode", "agent-scripts"]);
    assert.strictEqual(res2.mode, "agent-scripts");

    const res3 = parseTestArgs(["--mode=compile"]);
    assert.strictEqual(res3.mode, "compile");
  });

  await t.test("returns error for missing --mode value", () => {
    const res = parseTestArgs(["--mode"]);
    assert.ok(res.error?.includes("requires a value"));
  });

  await t.test(
    "returns error when flag immediately follows -m or --mode",
    () => {
      const res1 = parseTestArgs(["-m", "--all"]);
      assert.ok(res1.error?.includes("requires a value"));
      const res2 = parseTestArgs(["--mode", "-m"]);
      assert.ok(res2.error?.includes("requires a value"));
    },
  );

  await t.test("returns error for unsupported test mode", () => {
    const res = parseTestArgs(["non-existent-test"]);
    assert.ok(res.error?.includes("Unknown test mode"));
  });

  await t.test("all supported test modes are accepted", () => {
    for (const mode of TEST_MODES) {
      const res = parseTestArgs([mode]);
      assert.strictEqual(res.mode, mode);
    }
  });

  await t.test("returns error for unknown options", () => {
    const res = parseTestArgs(["--unknown-flag"]);
    assert.ok(res.error?.includes("Unknown option"));
  });
});

test("code-validation skill - parseFormatArgs", async (t) => {
  await t.test("defaults to all target without check", () => {
    const res = parseFormatArgs([]);
    assert.strictEqual(res.target, "all");
    assert.strictEqual(res.check, false);
  });

  await t.test("handles help flags", () => {
    assert.deepStrictEqual(parseFormatArgs(["-h"]), { help: true });
    assert.deepStrictEqual(parseFormatArgs(["--help"]), { help: true });
  });

  await t.test("parses positional target argument", () => {
    const res = parseFormatArgs(["go"]);
    assert.strictEqual(res.target, "go");
    assert.strictEqual(res.check, false);
  });

  await t.test("parses -c and --check flags", () => {
    const res1 = parseFormatArgs(["-c"]);
    assert.strictEqual(res1.check, true);
    assert.strictEqual(res1.target, "all");

    const res2 = parseFormatArgs(["prettier", "--check"]);
    assert.strictEqual(res2.target, "prettier");
    assert.strictEqual(res2.check, true);
  });

  await t.test("parses -t and --target flags", () => {
    const res1 = parseFormatArgs(["-t", "shfmt"]);
    assert.strictEqual(res1.target, "shfmt");

    const res2 = parseFormatArgs(["--target", "golangci-lint"]);
    assert.strictEqual(res2.target, "golangci-lint");

    const res3 = parseFormatArgs(["--target=gofmt"]);
    assert.strictEqual(res3.target, "gofmt");
  });

  await t.test("returns error for missing --target value", () => {
    const res = parseFormatArgs(["-t"]);
    assert.ok(res.error?.includes("requires a value"));
  });

  await t.test(
    "returns error when flag immediately follows -t or --target",
    () => {
      const res1 = parseFormatArgs(["-t", "--check"]);
      assert.ok(res1.error?.includes("requires a value"));
      const res2 = parseFormatArgs(["--target", "-c"]);
      assert.ok(res2.error?.includes("requires a value"));
    },
  );

  await t.test("returns error for unsupported format target", () => {
    const res = parseFormatArgs(["rustfmt"]);
    assert.ok(res.error?.includes("Unknown format target"));
  });

  await t.test("all supported format targets are accepted", () => {
    for (const target of SUPPORTED_TARGETS) {
      const res = parseFormatArgs([target]);
      assert.strictEqual(res.target, target);
    }
  });

  await t.test("returns error for unknown options", () => {
    const res = parseFormatArgs(["--unknown-flag"]);
    assert.ok(res.error?.includes("Unknown option"));
  });
});

test("code-validation skill - parseValidateArgs", async (t) => {
  await t.test("defaults to lint all and test unit without fix", () => {
    const res = parseValidateArgs([]);
    assert.strictEqual(res.fix, false);
    assert.strictEqual(res.all, false);
    assert.strictEqual(res.lintMode, "all");
    assert.strictEqual(res.testMode, "unit");
    assert.strictEqual(res.skipLint, false);
    assert.strictEqual(res.skipTest, false);
  });

  await t.test("handles help flags", () => {
    assert.deepStrictEqual(parseValidateArgs(["-h"]), { help: true });
    assert.deepStrictEqual(parseValidateArgs(["--help"]), { help: true });
  });

  await t.test("parses -a and --all flags", () => {
    const res = parseValidateArgs(["--all"]);
    assert.strictEqual(res.all, true);
    assert.strictEqual(res.lintMode, "all");
    assert.strictEqual(res.testMode, "all");
  });

  await t.test("parses -f and --fix flags", () => {
    const res = parseValidateArgs(["-f"]);
    assert.strictEqual(res.fix, true);
  });

  await t.test("parses custom lint and test modes", () => {
    const res = parseValidateArgs(["-l", "eslint", "-t", "workflow-scripts"]);
    assert.strictEqual(res.lintMode, "eslint");
    assert.strictEqual(res.testMode, "workflow-scripts");
  });

  await t.test("parses skip flags", () => {
    const res = parseValidateArgs(["--skip-lint", "--skip-test"]);
    assert.strictEqual(res.skipLint, true);
    assert.strictEqual(res.skipTest, true);
  });

  await t.test("returns error for invalid lint mode", () => {
    const res = parseValidateArgs(["-l", "non-existent"]);
    assert.ok(res.error?.includes("Unknown lint mode"));
  });

  await t.test("returns error for invalid test mode", () => {
    const res = parseValidateArgs(["-t", "non-existent"]);
    assert.ok(res.error?.includes("Unknown test mode"));
  });

  await t.test(
    "returns error when flag immediately follows -l or -t in parseValidateArgs",
    () => {
      const res1 = parseValidateArgs(["-l", "--all"]);
      assert.ok(res1.error?.includes("requires a value"));
      const res2 = parseValidateArgs(["-t", "--skip-lint"]);
      assert.ok(res2.error?.includes("requires a value"));
    },
  );

  await t.test(
    "falls back gracefully when --lint-mode= or --test-mode= has empty value",
    () => {
      const res = parseValidateArgs(["--lint-mode=", "--test-mode="]);
      assert.strictEqual(res.lintMode, "all");
      assert.strictEqual(res.testMode, "unit");
    },
  );

  await t.test(
    "falls back gracefully when empty strings are passed positionally for -l and -t",
    () => {
      const res = parseValidateArgs(["-l", "", "-t", ""]);
      assert.strictEqual(res.lintMode, "all");
      assert.strictEqual(res.testMode, "unit");
    },
  );

  await t.test("returns error for unknown options", () => {
    const res = parseValidateArgs(["--unknown-flag"]);
    assert.ok(res.error?.includes("Unknown option"));
  });

  await t.test("returns error for unexpected positional arguments", () => {
    const res = parseValidateArgs(["eslint"]);
    assert.ok(res.error?.includes("Unexpected argument"));
  });
});

test("code-validation skill - formatSummary", async (t) => {
  await t.test("formats passing summary", () => {
    const steps = {
      format: { success: true },
      lint: { success: true, mode: "all" },
      test: { success: true, mode: "unit" },
    };
    const summary = formatSummary(steps, true);
    assert.ok(summary.includes("Format:   ✅ PASSED"));
    assert.ok(summary.includes("Lint:     ✅ PASSED [mode: all]"));
    assert.ok(summary.includes("Tests:    ✅ PASSED [mode: unit]"));
    assert.ok(summary.includes("✅ ALL CHECKS PASSED"));
  });

  await t.test("formats failing summary with skipped steps", () => {
    const steps = {
      lint: { success: false, mode: "eslint" },
    };
    const summary = formatSummary(steps, false);
    assert.ok(summary.includes("Format:   ⚪ SKIPPED"));
    assert.ok(summary.includes("Lint:     ❌ FAILED [mode: eslint]"));
    assert.ok(summary.includes("Tests:    ⚪ SKIPPED"));
    assert.ok(summary.includes("❌ VALIDATION FAILED"));
  });
});

test("code-validation skill - execution integration", async (t) => {
  await t.test(
    "runValidate executes with skipped steps successfully",
    async () => {
      const res = await runValidate({
        skipLint: true,
        skipTest: true,
        fix: false,
        stdio: "pipe",
      });
      assert.strictEqual(res.success, true);
      assert.strictEqual(res.steps.format, undefined);
      assert.strictEqual(res.steps.lint, undefined);
      assert.strictEqual(res.steps.test, undefined);
    },
  );

  await t.test(
    "runValidate executes format step when fix is true with mock commandRunner",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        return { success: true, code: 0, stdout: "ok", stderr: "" };
      };
      const res = await runValidate({
        fix: true,
        skipLint: true,
        skipTest: true,
        commandRunner: mockRunner,
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.steps.format !== undefined);
      assert.strictEqual(res.steps.format.target, "all");
      assert.ok(executed.length >= 2);
    },
  );

  await t.test(
    "runValidate reports success: false when a sub-step fails with mock commandRunner",
    async () => {
      const mockRunner = async () => ({
        success: false,
        code: 2,
        stdout: "",
        stderr: "Lint error",
      });
      const res = await runValidate({
        skipLint: false,
        skipTest: true,
        lintMode: "eslint",
        commandRunner: mockRunner,
      });
      assert.strictEqual(res.success, false);
      assert.strictEqual(res.steps.lint.success, false);
      assert.strictEqual(res.steps.lint.code, 2);
    },
  );

  await t.test(
    "runLint delegates to commandRunner with proper args",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        return { success: true, code: 0, stdout: "cspell passed", stderr: "" };
      };
      const res = await runLint({ mode: "cspell", commandRunner: mockRunner });
      assert.strictEqual(res.mode, "cspell");
      assert.strictEqual(res.success, true);
      assert.strictEqual(res.stdout, "cspell passed");
      assert.strictEqual(executed[0].cmd, "cspell");
      assert.deepStrictEqual(executed[0].args, [
        "lint",
        "--no-progress",
        "**/*",
      ]);
    },
  );

  await t.test("runLint mode all executes make lint", async () => {
    const executed = [];
    const mockRunner = async (cmd, args) => {
      executed.push({ cmd, args });
      return { success: true, code: 0, stdout: "lint clean", stderr: "" };
    };
    const res = await runLint({ mode: "all", commandRunner: mockRunner });
    assert.strictEqual(res.mode, "all");
    assert.strictEqual(res.success, true);
    assert.strictEqual(executed[0].cmd, "make");
    assert.deepStrictEqual(executed[0].args, ["lint"]);
  });

  await t.test("runTest delegates to make unit without recursion", async () => {
    const executed = [];
    const mockRunner = async (cmd, args) => {
      executed.push({ cmd, args });
      return { success: true, code: 0, stdout: "tests passed", stderr: "" };
    };
    const res = await runTest({ mode: "unit", commandRunner: mockRunner });
    assert.strictEqual(res.mode, "unit");
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.stdout, "tests passed");
    assert.strictEqual(executed[0].cmd, "make");
    assert.deepStrictEqual(executed[0].args, ["unit"]);
  });

  await t.test("runTest mode acc delegates to make acc", async () => {
    const executed = [];
    const mockRunner = async (cmd, args) => {
      executed.push({ cmd, args });
      return { success: true, code: 0, stdout: "acc tests passed", stderr: "" };
    };
    const res = await runTest({ mode: "acc", commandRunner: mockRunner });
    assert.strictEqual(res.mode, "acc");
    assert.strictEqual(res.success, true);
    assert.strictEqual(executed[0].cmd, "make");
    assert.deepStrictEqual(executed[0].args, ["acc"]);
  });

  await t.test(
    "runFormat normalizes gofmt target to go with mock commandRunner",
    async () => {
      const goDir = path.join(os.tmpdir(), `go-fmt-${Date.now()}`);
      await fs.mkdir(goDir, { recursive: true });
      await fs.writeFile(path.join(goDir, "go.mod"), "module test\n");
      try {
        const executed = [];
        const mockRunner = async (cmd, args) => {
          executed.push({ cmd, args });
          return { success: true, code: 0, stdout: "", stderr: "" };
        };
        const res = await runFormat({
          target: "gofmt",
          check: true,
          cwd: goDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.target, "gofmt");
        assert.strictEqual(res.results.length, 1);
        assert.strictEqual(res.results[0].target, "go");
        assert.strictEqual(executed[0].cmd, "gofmt");
        assert.deepStrictEqual(executed[0].args, ["-l", "."]);
      } finally {
        await fs.rm(goDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runFormat executes prettier directly without npx wrapper",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        return { success: true, code: 0, stdout: "clean", stderr: "" };
      };
      const res = await runFormat({
        target: "prettier",
        check: true,
        commandRunner: mockRunner,
      });
      assert.strictEqual(res.target, "prettier");
      assert.strictEqual(res.success, true);
      assert.strictEqual(executed.length, 1);
      assert.strictEqual(executed[0].cmd, "prettier");
      assert.deepStrictEqual(executed[0].args, ["--check", "."]);
    },
  );

  await t.test("runFormat executes shfmt with commandRunner", async () => {
    const executed = [];
    const mockRunner = async (cmd, args) => {
      executed.push({ cmd, args });
      return { success: true, code: 0, stdout: "clean", stderr: "" };
    };
    const res = await runFormat({
      target: "shfmt",
      check: true,
      commandRunner: mockRunner,
    });
    assert.strictEqual(res.target, "shfmt");
    assert.strictEqual(res.success, true);
    assert.strictEqual(executed.length, 1);
  });

  await t.test(
    "runLint resolves script from getRepoRoot while passing custom cwd to commandRunner",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args, opts) => {
        executed.push({ cmd, args, opts });
        return { success: true, code: 0, stdout: "ok", stderr: "" };
      };
      const customCwd = path.join(os.tmpdir(), `custom-cwd-${Date.now()}`);
      await fs.mkdir(customCwd, { recursive: true });
      await fs.writeFile(
        path.join(customCwd, "go.mod"),
        "module test\n",
        "utf8",
      );
      try {
        const res = await runLint({
          mode: "all",
          cwd: customCwd,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, true);
        assert.strictEqual(executed.length, 1);
        assert.strictEqual(executed[0].cmd, "make");
        assert.deepStrictEqual(executed[0].args, ["lint"]);
        assert.strictEqual(executed[0].opts.cwd, customCwd);
      } finally {
        await fs
          .rm(customCwd, { recursive: true, force: true })
          .catch(() => {});
      }
    },
  );

  await t.test(
    "runFormat skips go and golangci-lint when go.mod is absent in target repository",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        return { success: true, code: 0, stdout: "clean", stderr: "" };
      };
      const nonGoDir = path.join(os.tmpdir(), `non-go-${Date.now()}`);
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runFormat({
          target: "all",
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, true);
        assert.ok(!executed.some((e) => e.cmd === "gofmt"));
        assert.ok(!executed.some((e) => e.cmd === "golangci-lint"));
        assert.ok(executed.some((e) => e.cmd === "prettier"));
        assert.ok(executed.some((e) => e.cmd === "shfmt"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runFormat skips explicit go and golangci-lint targets when go.mod is absent",
    async () => {
      const nonGoDir = path.join(os.tmpdir(), `non-go-explicit-${Date.now()}`);
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const resGo = await runFormat({ target: "gofmt", cwd: nonGoDir });
        assert.strictEqual(resGo.success, true);
        assert.ok(resGo.results[0].stdout.includes("no go.mod found"));

        const resLint = await runFormat({
          target: "golangci-lint",
          cwd: nonGoDir,
        });
        assert.strictEqual(resLint.success, true);
        assert.ok(resLint.results[0].stdout.includes("no go.mod found"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runLint skips when golangci-lint mode requested without go.mod",
    async () => {
      const nonGoDir = path.join(os.tmpdir(), `non-go-lint-${Date.now()}`);
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "golangci-lint",
          cwd: nonGoDir,
        });
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.code, 0);
        assert.ok(res.stdout.includes("no go.mod found"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runLint mode all skips missing go module error gracefully when individual targets pass",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args, opts) => {
        executed.push({ cmd, args, opts });
        if (args[0] === "lint") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              'level=error msg="[linters_context] typechecking error: pattern ./...: directory prefix . does not contain main module or its selected dependencies"',
          };
        }
        return {
          success: true,
          code: 0,
          stdout: `${args[0]} passed`,
          stderr: "",
        };
      };
      const nonGoDir = path.join(os.tmpdir(), `non-go-lint-all-${Date.now()}`);
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "all",
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.code, 0);
        assert.ok(res.stdout.includes("Skipping lint-go: no go.mod found"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runLint mode all with fix returns non-zero code when make fmt fails",
    async () => {
      const mockRunner = async (cmd, args) => {
        if (args[0] === "fmt") {
          return {
            success: false,
            code: 1,
            stdout: "",
            stderr: "make fmt failed",
          };
        }
        return {
          success: true,
          code: 0,
          stdout: "make lint passed",
          stderr: "",
        };
      };
      const res = await runLint({
        mode: "all",
        fix: true,
        commandRunner: mockRunner,
      });
      assert.strictEqual(res.success, false);
      assert.strictEqual(res.code, 1);
    },
  );

  await t.test(
    "runLint mode all with fix skips fmt-go on non-Go repository and runs non-Go fmt targets",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        if (args[0] === "-pn" && args[1] === "fmt") {
          return {
            success: true,
            code: 0,
            stdout: "fmt: fmt-go fmt-prettier\n",
            stderr: "",
          };
        }
        if (args[0] === "-pn" && args[1] === "lint") {
          return {
            success: true,
            code: 0,
            stdout: "lint: lint-go lint-scripts\n",
            stderr: "",
          };
        }
        if (args[0] === "-q") {
          return { success: true, code: 0, stdout: "", stderr: "" };
        }
        return {
          success: true,
          code: 0,
          stdout: `${args[0]} passed`,
          stderr: "",
        };
      };
      const nonGoDir = path.join(os.tmpdir(), `non-go-fmt-fix-${Date.now()}`);
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "all",
          fix: true,
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.code, 0);
        assert.ok(executed.some((e) => e.args[0] === "fmt-prettier"));
        assert.ok(!executed.some((e) => e.args[0] === "fmt-go"));
        assert.ok(!executed.some((e) => e.args[0] === "fmt"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runLint mode all does not mask unrelated lint errors when go.mod is absent",
    async () => {
      const mockRunner = async (cmd, args) => {
        if (args[0] === "lint") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              'level=error msg="[linters_context] typechecking error: pattern ./...: directory prefix . does not contain main module or its selected dependencies"',
          };
        }
        if (args[0] === "-q" && args[1] === "lint-commit") {
          return { success: true, code: 1, stdout: "", stderr: "" };
        }
        if (args[0] === "lint-format") {
          return {
            success: false,
            code: 1,
            stdout: "",
            stderr: "[error] Prettier syntax error in src/index.js",
          };
        }
        return {
          success: true,
          code: 0,
          stdout: "lint-scripts passed",
          stderr: "",
        };
      };
      const nonGoDir = path.join(
        os.tmpdir(),
        `non-go-lint-multi-${Date.now()}`,
      );
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "all",
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.code, 1);
        assert.ok(res.stderr.includes("Prettier syntax error"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runLint mode all does not mask lint-commit failures when go.mod is absent",
    async () => {
      const mockRunner = async (cmd, args) => {
        if (args[0] === "lint") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              'level=error msg="[linters_context] typechecking error: pattern ./...: directory prefix . does not contain main module or its selected dependencies"',
          };
        }
        if (args[0] === "-q" && args[1] === "lint-commit") {
          return { success: true, code: 1, stdout: "", stderr: "" };
        }
        if (args[0] === "lint-commit") {
          return {
            success: false,
            code: 1,
            stdout: "",
            stderr:
              "Commit linting failed: Conventional commit format required",
          };
        }
        return {
          success: true,
          code: 0,
          stdout: `${args[0]} passed`,
          stderr: "",
        };
      };
      const nonGoDir = path.join(os.tmpdir(), `non-go-commit-${Date.now()}`);
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "all",
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.code, 1);
        assert.ok(res.stderr.includes("Commit linting failed"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runLint mode all succeeds when no non-Go targets exist in Makefile",
    async () => {
      const mockRunner = async (cmd, args) => {
        if (args[0] === "lint") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              'level=error msg="[linters_context] typechecking error: pattern ./...: directory prefix . does not contain main module or its selected dependencies"',
          };
        }
        if (args[0] === "-q") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr: "No rule to make target",
          };
        }
        return { success: true, code: 0, stdout: "", stderr: "" };
      };
      const nonGoDir = path.join(
        os.tmpdir(),
        `non-go-empty-lint-${Date.now()}`,
      );
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "all",
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.code, 0);
        assert.ok(res.stdout.includes("Skipping lint-go: no go.mod found"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "discoverLintPrerequisites extracts target prerequisites from make database",
    async () => {
      const mockRunner = async (cmd, args) => {
        if (args[0] === "-pn" && args[1] === "lint") {
          return {
            success: true,
            code: 0,
            stdout: "lint: lint-go lint-terraform lint-scripts\n",
            stderr: "",
          };
        }
        return { success: false, code: 1, stdout: "", stderr: "" };
      };
      const prereqs = await discoverLintPrerequisites(mockRunner, "/dummy");
      assert.deepStrictEqual(prereqs, [
        "lint-go",
        "lint-terraform",
        "lint-scripts",
      ]);
    },
  );

  await t.test(
    "discoverFmtPrerequisites extracts fmt prerequisites from make database",
    async () => {
      const mockRunner = async (cmd, args) => {
        if (args[0] === "-pn" && args[1] === "fmt") {
          return {
            success: true,
            code: 0,
            stdout: "fmt: fmt-go fmt-prettier fmt-shfmt\n",
            stderr: "",
          };
        }
        return { success: false, code: 1, stdout: "", stderr: "" };
      };
      const prereqs = await discoverFmtPrerequisites(mockRunner, "/dummy");
      assert.deepStrictEqual(prereqs, ["fmt-go", "fmt-prettier", "fmt-shfmt"]);
    },
  );

  await t.test(
    "runLint mode all executes custom non-Go targets like lint-terraform",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        if (args[0] === "lint") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              'level=error msg="typechecking error: pattern ./...: directory prefix . does not contain main module"',
          };
        }
        if (args[0] === "-pn" && args[1] === "lint") {
          return {
            success: true,
            code: 0,
            stdout: "lint: lint-go lint-terraform\n",
            stderr: "",
          };
        }
        if (args[0] === "-q" && args[1] === "lint-terraform") {
          return { success: true, code: 1, stdout: "", stderr: "" };
        }
        if (args[0] === "lint-terraform") {
          return {
            success: true,
            code: 0,
            stdout: "terraform lint passed",
            stderr: "",
          };
        }
        return { success: false, code: 2, stdout: "", stderr: "No rule" };
      };
      const nonGoDir = path.join(
        os.tmpdir(),
        `non-go-custom-lint-${Date.now()}`,
      );
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "all",
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.code, 0);
        assert.ok(executed.some((e) => e.args[0] === "lint-terraform"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "discoverLintPrerequisites handles backslash continuation lines in Makefile",
    async () => {
      const tmpDir = path.join(os.tmpdir(), `makefile-cont-${Date.now()}`);
      await fs.mkdir(tmpDir, { recursive: true });
      await fs.writeFile(
        path.join(tmpDir, "GNUmakefile"),
        "lint: lint-go \\\n\tlint-terraform \\\n\tlint-scripts\n\nlint-go:\n\t@true\n",
        "utf8",
      );
      try {
        const mockRunner = async () => ({
          success: false,
          code: 1,
          stdout: "",
          stderr: "make failed",
        });
        const prereqs = await discoverLintPrerequisites(mockRunner, tmpDir);
        assert.deepStrictEqual(prereqs, [
          "lint-go",
          "lint-terraform",
          "lint-scripts",
        ]);
      } finally {
        await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );

  await t.test(
    "runLint mode all propagates broken target when make -q fails with broken dependency",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        if (args[0] === "lint") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              'level=error msg="typechecking error: pattern ./...: directory prefix . does not contain main module"',
          };
        }
        if (args[0] === "-pn" && args[1] === "lint") {
          return {
            success: true,
            code: 0,
            stdout: "lint: lint-go lint-terraform\n",
            stderr: "",
          };
        }
        if (args[0] === "-q" && args[1] === "lint-terraform") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              "make: *** No rule to make target 'dep.tf', needed by 'lint-terraform'.  Stop.",
          };
        }
        if (args[0] === "lint-terraform") {
          return {
            success: false,
            code: 2,
            stdout: "",
            stderr:
              "make: *** No rule to make target 'dep.tf', needed by 'lint-terraform'.  Stop.",
          };
        }
        return { success: false, code: 2, stdout: "", stderr: "No rule" };
      };
      const nonGoDir = path.join(
        os.tmpdir(),
        `non-go-broken-target-${Date.now()}`,
      );
      await fs.mkdir(nonGoDir, { recursive: true });
      try {
        const res = await runLint({
          mode: "all",
          cwd: nonGoDir,
          commandRunner: mockRunner,
        });
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.code, 2);
        assert.ok(executed.some((e) => e.args[0] === "lint-terraform"));
      } finally {
        await fs.rm(nonGoDir, { recursive: true, force: true }).catch(() => {});
      }
    },
  );
});

test("code-validation skill - review.js and orchestrator CLI parsing", async (t) => {
  await t.test("parseReviewArgs defaults and help flag", () => {
    const opts = parseReviewArgs([]);
    assert.strictEqual(opts.useCase, "6");
    assert.strictEqual(opts.approvePlan, true);
    assert.strictEqual(opts.noCommit, true);
    assert.strictEqual(opts.autoCommit, false);
    assert.strictEqual(opts.help, false);

    const helpOpts = parseReviewArgs(["--help"]);
    assert.strictEqual(helpOpts.help, true);
  });

  await t.test("parseReviewArgs parses flags and options", () => {
    const opts = parseReviewArgs([
      "--review-loop",
      "--auto-commit",
      "-t",
      "Special Task",
    ]);
    assert.strictEqual(opts.useCase, "6");
    assert.strictEqual(opts.autoCommit, true);
    assert.strictEqual(opts.noCommit, false);
    assert.strictEqual(opts.objective, "Special Task");

    const prOpts = parseReviewArgs(["--pr-comments", "--no-commit"]);
    assert.strictEqual(prOpts.useCase, "5");
    assert.strictEqual(prOpts.noCommit, true);

    const invalidRangeOpts = parseReviewArgs(["-u", "9"]);
    assert.ok(
      invalidRangeOpts.error?.includes("requires a numeric value (1-6)"),
    );

    const invalidAlphaOpts = parseReviewArgs(["--use-case=abc"]);
    assert.ok(
      invalidAlphaOpts.error?.includes("requires a numeric value (1-6)"),
    );

    const unknownOpt = parseReviewArgs(["--auto-committ"]);
    assert.ok(
      unknownOpt.error &&
        unknownOpt.error.includes("Unknown option: --auto-committ"),
    );

    const conflictOpts1 = parseReviewArgs(["--no-commit", "--auto-commit"]);
    assert.ok(
      conflictOpts1.error?.includes(
        "Cannot specify both --no-commit and --auto-commit simultaneously",
      ),
    );

    const conflictOpts2 = parseReviewArgs(["--auto-commit", "--no-commit"]);
    assert.ok(
      conflictOpts2.error?.includes(
        "Cannot specify both --no-commit and --auto-commit simultaneously",
      ),
    );
  });

  await t.test(
    "runReview invokes orchestrator with correct flags",
    async () => {
      const executed = [];
      const mockRunner = async (cmd, args) => {
        executed.push({ cmd, args });
        return { success: true, code: 0, stdout: "ok", stderr: "" };
      };

      const res = await runReview(
        { useCase: "6", approvePlan: true, noCommit: true },
        { runCmd: mockRunner },
      );
      assert.strictEqual(res.success, true);
      assert.strictEqual(executed.length, 1);
      assert.ok(executed[0].args.includes("--non-interactive"));
      assert.ok(executed[0].args.includes("--use-case"));
      assert.ok(executed[0].args.includes("6"));
      assert.ok(executed[0].args.includes("--yes"));
      assert.ok(executed[0].args.includes("--no-commit"));
    },
  );

  await t.test("parseOrchestratorArgs parses options correctly", () => {
    const defaultOpts = parseOrchestratorArgs([]);
    assert.strictEqual(
      defaultOpts.useCase,
      "",
      "useCase should be empty string by default for interactive selection",
    );
    assert.strictEqual(defaultOpts.approvePlan, false);
    assert.strictEqual(defaultOpts.help, false);

    const helpLong = parseOrchestratorArgs(["--help"]);
    assert.strictEqual(helpLong.help, true);
    assert.strictEqual(helpLong.error, undefined);

    const helpShort = parseOrchestratorArgs(["-h"]);
    assert.strictEqual(helpShort.help, true);
    assert.strictEqual(helpShort.error, undefined);

    const taskOnlyOpts = parseOrchestratorArgs([
      "--use-case",
      "1",
      "--task",
      "do work",
    ]);
    assert.strictEqual(taskOnlyOpts.useCase, "1");
    assert.strictEqual(taskOnlyOpts.objective, "do work");
    assert.strictEqual(
      taskOnlyOpts.noCommit,
      false,
      "noCommit must be false when --no-commit is not supplied",
    );
    assert.strictEqual(taskOnlyOpts.nonInteractive, false);

    const reviewOpts = parseOrchestratorArgs([
      "--review-loop",
      "--yes",
      "--no-commit",
    ]);
    assert.strictEqual(reviewOpts.useCase, "6");
    assert.strictEqual(reviewOpts.approvePlan, true);
    assert.strictEqual(reviewOpts.noCommit, true);

    const camelOpts = parseOrchestratorArgs([
      "--review-loop",
      "--yes",
      "--noCommit",
    ]);
    assert.strictEqual(camelOpts.useCase, "6");
    assert.strictEqual(camelOpts.approvePlan, true);
    assert.strictEqual(camelOpts.noCommit, true);

    const nonInteractiveOpts = parseOrchestratorArgs(["--non-interactive"]);
    assert.strictEqual(
      nonInteractiveOpts.nonInteractive,
      true,
      "nonInteractive should be true",
    );
    assert.strictEqual(
      nonInteractiveOpts.approvePlan,
      true,
      "approvePlan should be true",
    );
    assert.strictEqual(
      nonInteractiveOpts.noCommit,
      true,
      "noCommit should be true",
    );

    const nonInteractiveCamel = parseOrchestratorArgs(["--noninteractive"]);
    assert.strictEqual(
      nonInteractiveCamel.nonInteractive,
      true,
      "nonInteractive should be true",
    );

    const prCommentsOpts = parseOrchestratorArgs([
      "--pr-comments",
      "--non-interactive",
    ]);
    assert.strictEqual(prCommentsOpts.useCase, "5");
    assert.strictEqual(
      prCommentsOpts.nonInteractive,
      true,
      "nonInteractive should be true",
    );
    assert.strictEqual(
      prCommentsOpts.approvePlan,
      true,
      "approvePlan should be true",
    );
    assert.strictEqual(
      prCommentsOpts.noCommit,
      true,
      "noCommit should be true",
    );

    const unknownOpt = parseOrchestratorArgs(["--unknown-flag-123"]);
    assert.ok(unknownOpt.error && unknownOpt.error.includes("unknown option"));

    const taskShortOpt = parseOrchestratorArgs(["-t", "Fix issue", "-u", "1"]);
    assert.strictEqual(taskShortOpt.objective, "Fix issue");
    assert.strictEqual(taskShortOpt.useCase, "1");

    const taskEqualOpt = parseOrchestratorArgs(["-t=Fix equal issue"]);
    assert.strictEqual(taskEqualOpt.objective, "=Fix equal issue");

    const reviewEqualOpt = parseReviewArgs(["-t=Fix review issue"]);
    assert.strictEqual(reviewEqualOpt.objective, "Fix review issue");

    const swallowGuardOpts = parseOrchestratorArgs([
      "-u",
      "1",
      "--noninteractive",
      "-t",
      "some objective",
      "--noCommit",
    ]);
    assert.strictEqual(swallowGuardOpts.useCase, "1");
    assert.strictEqual(swallowGuardOpts.objective, "some objective");
    assert.strictEqual(swallowGuardOpts.nonInteractive, true);
    assert.strictEqual(swallowGuardOpts.noCommit, true);
  });
});
