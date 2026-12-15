# Changelog

## [4.0.1](https://github.com/rancher/terraform-rancher2-aws/compare/v4.0.0...v4.0.1) (2026-12-15)


### Bug Fixes

* bump googleapis/release-please-action from 5.0.0 to 5.0.2 ([#215](https://github.com/rancher/terraform-rancher2-aws/issues/215)) ([cc02205](https://github.com/rancher/terraform-rancher2-aws/commit/cc02205b1043c3f28015a6038ef066212af33402))

## [4.0.0](https://github.com/rancher/terraform-rancher2-aws/compare/v3.1.5...v4.0.0) (2026-12-09)


### ⚠ BREAKING CHANGES

* remove rpm install and standardize on tarball delivery ([#205](https://github.com/rancher/terraform-rancher2-aws/issues/205))

### Bug Fixes

* add reconciliation hooks to install and bootstrap modules ([#210](https://github.com/rancher/terraform-rancher2-aws/issues/210)) ([903bbd3](https://github.com/rancher/terraform-rancher2-aws/commit/903bbd38c140653dd79eb3b9e01a6d87d1220ded))
* bump aws-actions/configure-aws-credentials from 6.3.0 to 6.3.2 ([#209](https://github.com/rancher/terraform-rancher2-aws/issues/209)) ([4bdccf0](https://github.com/rancher/terraform-rancher2-aws/commit/4bdccf0408a1acd957cde872c469e13a39aaf6e6))
* bump rancher-eio/read-vault-secrets from 4c8f4e741954651c502bb7739c46ae1bad26b44d to 282ca339e6cd3a2dd7ad92448b9389de9c88222a ([#208](https://github.com/rancher/terraform-rancher2-aws/issues/208)) ([a98aad2](https://github.com/rancher/terraform-rancher2-aws/commit/a98aad2002a34bee218bc11bbe1942bdd3cd5478))
* bump rancher-eio/read-vault-secrets from dfae8acd43a9e170fca5f90168da22f814fe4e9a to 4c8f4e741954651c502bb7739c46ae1bad26b44d ([#201](https://github.com/rancher/terraform-rancher2-aws/issues/201)) ([cfa818f](https://github.com/rancher/terraform-rancher2-aws/commit/cfa818f179ca4159a15a59cf6d65c534a4bc1956))
* format repository and update .gemini tooling ([#211](https://github.com/rancher/terraform-rancher2-aws/issues/211)) ([f363cfe](https://github.com/rancher/terraform-rancher2-aws/commit/f363cfe0632ba7352dc776594ae691622c2c605f))
* reduce deploy attempts, cap test retries, and use staging acme ([#204](https://github.com/rancher/terraform-rancher2-aws/issues/204)) ([d176309](https://github.com/rancher/terraform-rancher2-aws/commit/d176309118c4bc441cf614b90a1dabddbadc884a))
* resolve cluster creation timeout and 409 conflict ([#206](https://github.com/rancher/terraform-rancher2-aws/issues/206)) ([d75f3b8](https://github.com/rancher/terraform-rancher2-aws/commit/d75f3b85529e3b57d868309da477811b1c131884))
* resolve rancher bootstrap deadlock and consolidate ci cleanup ([#212](https://github.com/rancher/terraform-rancher2-aws/issues/212)) ([2a8a845](https://github.com/rancher/terraform-rancher2-aws/commit/2a8a8455975ee5cef3eda2e41f372d8418f1b5b3))
* retry nix-run with backoff, pass token, and enable test fail-fast ([#214](https://github.com/rancher/terraform-rancher2-aws/issues/214)) ([13b10ba](https://github.com/rancher/terraform-rancher2-aws/commit/13b10babbb7ac92271d9254ab43a1bde1082d88a))
* update deploy retries, cert timeouts, cleanup, and dev env ([#203](https://github.com/rancher/terraform-rancher2-aws/issues/203)) ([2d9e225](https://github.com/rancher/terraform-rancher2-aws/commit/2d9e2257b6f097347387393a8975f35329c1ac4f))


### Code Refactoring

* remove rpm install and standardize on tarball delivery ([#205](https://github.com/rancher/terraform-rancher2-aws/issues/205)) ([d0236f3](https://github.com/rancher/terraform-rancher2-aws/commit/d0236f372782798dcf3574ed8024e1434ec97bf3))

## [3.1.5](https://github.com/rancher/terraform-rancher2-aws/compare/v3.1.4...v3.1.5) (2026-09-22)

### Bug Fixes

- add agentic framework ([#169](https://github.com/rancher/terraform-rancher2-aws/issues/169)) ([f6f8024](https://github.com/rancher/terraform-rancher2-aws/commit/f6f8024e361ed7be74f2d23903cd8427a8d2435f))
- add long-lived plans and clean up legacy files ([#189](https://github.com/rancher/terraform-rancher2-aws/issues/189)) ([2e2ad36](https://github.com/rancher/terraform-rancher2-aws/commit/2e2ad36e87bee756fd8f3d08a0defb420c8111d3))
- add operational developer helper scripts and tools ([#188](https://github.com/rancher/terraform-rancher2-aws/issues/188)) ([cdf9ccf](https://github.com/rancher/terraform-rancher2-aws/commit/cdf9ccf2d9deab9d73eaf4b1d526c4400af42734))
- add workflow container and add or update plans and instructions ([#170](https://github.com/rancher/terraform-rancher2-aws/issues/170)) ([b0b7730](https://github.com/rancher/terraform-rancher2-aws/commit/b0b7730eb42bef5bebf78a7b0dbe24fc62905412))
- bump actions/checkout from 6.0.2 to 6.0.3 ([#163](https://github.com/rancher/terraform-rancher2-aws/issues/163)) ([6f0cbc7](https://github.com/rancher/terraform-rancher2-aws/commit/6f0cbc7643e17ccf93bfef6b37e1cac768135553))
- bump actions/checkout from 6.0.3 to 7.0.0 ([#166](https://github.com/rancher/terraform-rancher2-aws/issues/166)) ([c7626e0](https://github.com/rancher/terraform-rancher2-aws/commit/c7626e0e20ccd75df3bff30179295d75f8c4e453))
- bump actions/checkout from 7.0.0 to 7.0.1 ([#183](https://github.com/rancher/terraform-rancher2-aws/issues/183)) ([dc9870f](https://github.com/rancher/terraform-rancher2-aws/commit/dc9870f150e3d696346f7edc2d4585314c127b09))
- bump aws-actions/configure-aws-credentials from 6.1.1 to 6.2.0 ([#164](https://github.com/rancher/terraform-rancher2-aws/issues/164)) ([939d6eb](https://github.com/rancher/terraform-rancher2-aws/commit/939d6eb9532a47d6b7b3f0ba394001bf8e9f55bc))
- bump aws-actions/configure-aws-credentials from 6.2.0 to 6.2.1 ([#167](https://github.com/rancher/terraform-rancher2-aws/issues/167)) ([7c529a1](https://github.com/rancher/terraform-rancher2-aws/commit/7c529a19c5f4b5436ef4cee6d64c01f0523b202b))
- bump aws-actions/configure-aws-credentials from 6.2.1 to 6.2.2 ([#173](https://github.com/rancher/terraform-rancher2-aws/issues/173)) ([7b5c454](https://github.com/rancher/terraform-rancher2-aws/commit/7b5c454b1c24acfb07e6191fd84458a3c7ce6980))
- bump aws-actions/configure-aws-credentials from 6.2.2 to 6.2.3 ([#181](https://github.com/rancher/terraform-rancher2-aws/issues/181)) ([88be7c2](https://github.com/rancher/terraform-rancher2-aws/commit/88be7c20d9fe00ed7e195718c7435afcb75a11b3))
- bump aws-actions/configure-aws-credentials from 6.2.3 to 6.2.4 ([#194](https://github.com/rancher/terraform-rancher2-aws/issues/194)) ([cc238fa](https://github.com/rancher/terraform-rancher2-aws/commit/cc238fa06537cd9ace47dc2161bc98ac658ac211))
- bump fossas/fossa-action from 1.9.0 to 2.0.0 ([#168](https://github.com/rancher/terraform-rancher2-aws/issues/168)) ([f55f9d0](https://github.com/rancher/terraform-rancher2-aws/commit/f55f9d03c9cc02b63a317f86f317bfe6f8ae0d7c))
- bump integrations/github from 6.8.0 to 6.13.0 in /modules/cluster/node_template ([#182](https://github.com/rancher/terraform-rancher2-aws/issues/182)) ([63c5aee](https://github.com/rancher/terraform-rancher2-aws/commit/63c5aeee1ef588f74351580e20c86018cdb434d0))
- bump rancher-eio/read-vault-secrets ([#190](https://github.com/rancher/terraform-rancher2-aws/issues/190)) ([bc13cd5](https://github.com/rancher/terraform-rancher2-aws/commit/bc13cd5da69ef1cea83e9878028efc7d62ba712c))
- configure core agentic guidelines, workflows, and rules ([#186](https://github.com/rancher/terraform-rancher2-aws/issues/186)) ([9c20165](https://github.com/rancher/terraform-rancher2-aws/commit/9c201653be1e5c65978e4b8a83ad6e796527638a))
- implement execution hooks and planning security ([#187](https://github.com/rancher/terraform-rancher2-aws/issues/187)) ([44a771c](https://github.com/rancher/terraform-rancher2-aws/commit/44a771c8a2452160916cd846cad2fdf6d7b47f1a))
- increase test timeout to 4 hours ([#178](https://github.com/rancher/terraform-rancher2-aws/issues/178)) ([dd09ab5](https://github.com/rancher/terraform-rancher2-aws/commit/dd09ab59b8ab81ad962860b93516611726d775c5))
- only install colima in darwin systems ([#179](https://github.com/rancher/terraform-rancher2-aws/issues/179)) ([59dfdec](https://github.com/rancher/terraform-rancher2-aws/commit/59dfdec02d2ca6bfa0ede0792ec6f31c1dbc55f4))
- provide a dedicated ci environment package ([#200](https://github.com/rancher/terraform-rancher2-aws/issues/200)) ([04965ca](https://github.com/rancher/terraform-rancher2-aws/commit/04965cafabc05b029ef49f5d0b9c8d7c0e81be34))
- reduce parallelism and Go max processors to prevent CPU pinning ([#184](https://github.com/rancher/terraform-rancher2-aws/issues/184)) ([5794b89](https://github.com/rancher/terraform-rancher2-aws/commit/5794b89fc4dbc1740cabcbbc0385a848d6221a37))
- refactor test suite ([#174](https://github.com/rancher/terraform-rancher2-aws/issues/174)) ([07a67ec](https://github.com/rancher/terraform-rancher2-aws/commit/07a67ec2adac6e5960fc1d920bf6be4c2e8f8391))
- remove release please from container ([#177](https://github.com/rancher/terraform-rancher2-aws/issues/177)) ([a9416c2](https://github.com/rancher/terraform-rancher2-aws/commit/a9416c2a449bd7a035fcf1a67d9b6bbc1aefc313))
- rework the workflows to new standards ([#172](https://github.com/rancher/terraform-rancher2-aws/issues/172)) ([339b737](https://github.com/rancher/terraform-rancher2-aws/commit/339b737e7a05038357c3b4642f94a96252fbc974))
- test in a matrix ([#199](https://github.com/rancher/terraform-rancher2-aws/issues/199)) ([5dea169](https://github.com/rancher/terraform-rancher2-aws/commit/5dea169d86405c3412efca6643ebaec568bab907))
- this fixes a shellcheck error in a temporary script ([#176](https://github.com/rancher/terraform-rancher2-aws/issues/176)) ([5f6c403](https://github.com/rancher/terraform-rancher2-aws/commit/5f6c4030e9eae706dfa9fc6580fcfae90fe1e13b))
- update development environment nix configurations ([#185](https://github.com/rancher/terraform-rancher2-aws/issues/185)) ([0e12e90](https://github.com/rancher/terraform-rancher2-aws/commit/0e12e90f24175e618c414ce36da96bee38882f24))
- update modules and actions and adjust Rancher version ([#198](https://github.com/rancher/terraform-rancher2-aws/issues/198)) ([f8208d3](https://github.com/rancher/terraform-rancher2-aws/commit/f8208d3e49f468e18429c20e93970b5de8fde357))
- use proper import path for release scripts in container ([#175](https://github.com/rancher/terraform-rancher2-aws/issues/175)) ([57c7cd8](https://github.com/rancher/terraform-rancher2-aws/commit/57c7cd8b448b31203eee4ce2b86e828829c88644))

## [3.1.4](https://github.com/rancher/terraform-rancher2-aws/compare/v3.1.3...v3.1.4) (2026-05-28)

### Bug Fixes

- add cloud credentials for downstream deploy ([#160](https://github.com/rancher/terraform-rancher2-aws/issues/160)) ([a0c8a34](https://github.com/rancher/terraform-rancher2-aws/commit/a0c8a3460f018265ee3bbba72c4e8abc5591fc79))
- add words to spelling list ([#159](https://github.com/rancher/terraform-rancher2-aws/issues/159)) ([f03148f](https://github.com/rancher/terraform-rancher2-aws/commit/f03148f472d3f6029c74445fa5081a3ea7c195c9))
- bump actions/checkout from 5 to 6 ([#138](https://github.com/rancher/terraform-rancher2-aws/issues/138)) ([b918e04](https://github.com/rancher/terraform-rancher2-aws/commit/b918e0457f6d4d6652c265b77752882a5468048f))
- bump actions/github-script from 8 to 9 ([#149](https://github.com/rancher/terraform-rancher2-aws/issues/149)) ([2d116e0](https://github.com/rancher/terraform-rancher2-aws/commit/2d116e0e50fcf5ffa730da97b736081d2dfb4da4))
- bump actions/github-script from d746ffe35508b1917358783b479e04febd2b8f71 to 3a2844b7e9c422d3c10d287c895573f7108da1b3 ([#151](https://github.com/rancher/terraform-rancher2-aws/issues/151)) ([44b6144](https://github.com/rancher/terraform-rancher2-aws/commit/44b6144aef2855680ee095a397cb1b2030204fa9))
- bump aws-actions/configure-aws-credentials from 6.1.0 to 6.1.1 ([#155](https://github.com/rancher/terraform-rancher2-aws/issues/155)) ([64ffe21](https://github.com/rancher/terraform-rancher2-aws/commit/64ffe213d6c28ffa7edecdd5f665f46ada2786a2))
- downstream split node ([#158](https://github.com/rancher/terraform-rancher2-aws/issues/158)) ([a77ee84](https://github.com/rancher/terraform-rancher2-aws/commit/a77ee8472158cd1e4c303761a3bb723ab6d99913))
- Pin GH Actions to commit sha ([#148](https://github.com/rancher/terraform-rancher2-aws/issues/148)) ([df517db](https://github.com/rancher/terraform-rancher2-aws/commit/df517dbf3109464c5696e3fa642d12a52ea6dc51))
- update modules, workflows, tests, examples, etc ([#156](https://github.com/rancher/terraform-rancher2-aws/issues/156)) ([4c86acd](https://github.com/rancher/terraform-rancher2-aws/commit/4c86acd691371be6257158675064f62b3191958a))
- update to new module versions ([#157](https://github.com/rancher/terraform-rancher2-aws/issues/157)) ([6f9162b](https://github.com/rancher/terraform-rancher2-aws/commit/6f9162bfa6a1885f01d7ae77928b6c6de10bf8ed))

## [3.1.3](https://github.com/rancher/terraform-rancher2-aws/compare/v3.1.2...v3.1.3) (2026-02-10)

### Bug Fixes

- add FOSSA scanning workflow ([#143](https://github.com/rancher/terraform-rancher2-aws/issues/143)) ([280be2c](https://github.com/rancher/terraform-rancher2-aws/commit/280be2c2e0703f9f238c23b06905567d274ecd92))
- bump configure aws credentials from 5 to 6 ([#144](https://github.com/rancher/terraform-rancher2-aws/issues/144)) ([2da4485](https://github.com/rancher/terraform-rancher2-aws/commit/2da448577dc6cb421b2ae3ec9ac152e3ec2b6d54))
- switch out secret for secret_v1 ([#145](https://github.com/rancher/terraform-rancher2-aws/issues/145)) ([5bfb645](https://github.com/rancher/terraform-rancher2-aws/commit/5bfb645529d81f7e93861541714c20bb9a1c176c))

## [3.1.2](https://github.com/rancher/terraform-rancher2-aws/compare/v3.1.1...v3.1.2) (2025-12-02)

### Bug Fixes

- lint create and destroy scripts ([#137](https://github.com/rancher/terraform-rancher2-aws/issues/137)) ([8af41ae](https://github.com/rancher/terraform-rancher2-aws/commit/8af41ae98e68a62d7d3c913a943c041369d0d1d6))
- lint errors and add lint check to CI ([#136](https://github.com/rancher/terraform-rancher2-aws/issues/136)) ([c5652b0](https://github.com/rancher/terraform-rancher2-aws/commit/c5652b0ed1897e6baa14400b643a489c214cb69b))
- manage admin password better ([#140](https://github.com/rancher/terraform-rancher2-aws/issues/140)) ([99bff0d](https://github.com/rancher/terraform-rancher2-aws/commit/99bff0de617b73898a144edd8c26cb51e09573dc))
- resolve variable problems in nix shell ([#141](https://github.com/rancher/terraform-rancher2-aws/issues/141)) ([593058e](https://github.com/rancher/terraform-rancher2-aws/commit/593058ed2d9ca1d963b2a9b3ceb494f0d882c886))
- runner should have a default ([#142](https://github.com/rancher/terraform-rancher2-aws/issues/142)) ([ce7a5c4](https://github.com/rancher/terraform-rancher2-aws/commit/ce7a5c43dd7cf16d073131fa3f33fe0ac0808d26))
- separate install from bootstrap ([#134](https://github.com/rancher/terraform-rancher2-aws/issues/134)) ([f3eaf65](https://github.com/rancher/terraform-rancher2-aws/commit/f3eaf65b024101be2d81a1b3c9ba1591225d3d9c))

## [3.1.1](https://github.com/rancher/terraform-rancher2-aws/compare/v3.1.0...v3.1.1) (2025-10-22)

### Bug Fixes

- checkout before installing nix ([#130](https://github.com/rancher/terraform-rancher2-aws/issues/130)) ([59a71fc](https://github.com/rancher/terraform-rancher2-aws/commit/59a71fcfee2d463ef5541196e08fc0f75544d885))
- create a slow mode for testing ([#131](https://github.com/rancher/terraform-rancher2-aws/issues/131)) ([f17a4da](https://github.com/rancher/terraform-rancher2-aws/commit/f17a4dab70dbc79a502c4bc862228f3fec68a8c2))
- dependency issues in deploy module ([#128](https://github.com/rancher/terraform-rancher2-aws/issues/128)) ([611400b](https://github.com/rancher/terraform-rancher2-aws/commit/611400b718ba2794ff22481318b039a6a6ec53ae))
- try to get the nodes 3 times before failure ([#132](https://github.com/rancher/terraform-rancher2-aws/issues/132)) ([28a1977](https://github.com/rancher/terraform-rancher2-aws/commit/28a1977a9ccb582ef6661d47cd083270fcdab19a))

## [3.1.0](https://github.com/rancher/terraform-rancher2-aws/compare/v3.0.0...v3.1.0) (2025-10-16)

### Features

- implement the file provider ([#115](https://github.com/rancher/terraform-rancher2-aws/issues/115)) ([d05249b](https://github.com/rancher/terraform-rancher2-aws/commit/d05249bb8d8e918c028275792552a770ea600e14))

### Bug Fixes

- bump checkout from 4 to 5 ([#112](https://github.com/rancher/terraform-rancher2-aws/issues/112)) ([b1ad6fe](https://github.com/rancher/terraform-rancher2-aws/commit/b1ad6fec7e22802c16c2a973d616cb3585e26f3d))
- bump configure aws credentials from 4 to 5 ([#114](https://github.com/rancher/terraform-rancher2-aws/issues/114)) ([62d8580](https://github.com/rancher/terraform-rancher2-aws/commit/62d85808d94afe92dd19cfe329663c2dd1ea562e))
- bump github script from 7 to 8 ([#113](https://github.com/rancher/terraform-rancher2-aws/issues/113)) ([623c2e1](https://github.com/rancher/terraform-rancher2-aws/commit/623c2e181a6d3c9f6b4063e48e02d073080b5102))
- change directory rather than push it ([#121](https://github.com/rancher/terraform-rancher2-aws/issues/121)) ([3c161fb](https://github.com/rancher/terraform-rancher2-aws/commit/3c161fb1f6cfbb0b18f406bbec6c5a0e3cbdf457))
- fail back to previous flake if upgrade fails ([#126](https://github.com/rancher/terraform-rancher2-aws/issues/126)) ([4450eb9](https://github.com/rancher/terraform-rancher2-aws/commit/4450eb9c683fb26cf1e5e138d5fa23901179f91c))
- generate create and destroy scripts ([#120](https://github.com/rancher/terraform-rancher2-aws/issues/120)) ([fbbfcef](https://github.com/rancher/terraform-rancher2-aws/commit/fbbfcef29bdb4da5a7755d1e5bf8af67ba0f248d))
- increase permissions and return to directory ([#122](https://github.com/rancher/terraform-rancher2-aws/issues/122)) ([c3f2da9](https://github.com/rancher/terraform-rancher2-aws/commit/c3f2da99e283ac857ec29fb2aa8c17692e3455ff))
- null provider is no longer necessary ([#127](https://github.com/rancher/terraform-rancher2-aws/issues/127)) ([e91fcff](https://github.com/rancher/terraform-rancher2-aws/commit/e91fcffa91521a19810bc1b823ad20eb34d2ce95))
- reduce test concurrency ([#125](https://github.com/rancher/terraform-rancher2-aws/issues/125)) ([e58984f](https://github.com/rancher/terraform-rancher2-aws/commit/e58984fe576f1161b031f13a19769ff0bd77e82a))
- replace local script with file ([#119](https://github.com/rancher/terraform-rancher2-aws/issues/119)) ([0feba34](https://github.com/rancher/terraform-rancher2-aws/commit/0feba34ec7a32505edeef246e816c2c71a403745))
- set config and environment file permissions ([#117](https://github.com/rancher/terraform-rancher2-aws/issues/117)) ([cda2ae7](https://github.com/rancher/terraform-rancher2-aws/commit/cda2ae7281c03664e282ed0e1995562dc5e2ef5a))
- shell needs a dot over the source command ([#118](https://github.com/rancher/terraform-rancher2-aws/issues/118)) ([67e90c0](https://github.com/rancher/terraform-rancher2-aws/commit/67e90c044c15397dac47308edf4fa3a6bfc54f76))
- slow down tests to prevent throttling ([#123](https://github.com/rancher/terraform-rancher2-aws/issues/123)) ([275dad5](https://github.com/rancher/terraform-rancher2-aws/commit/275dad535f3ca1541b1c06601bace98cd37e311f))
- update readme with child module info ([#124](https://github.com/rancher/terraform-rancher2-aws/issues/124)) ([c304cd6](https://github.com/rancher/terraform-rancher2-aws/commit/c304cd6cd118a37711390f011253f56848abbde3))

## [3.0.0](https://github.com/rancher/terraform-rancher2-aws/compare/v2.0.1...v3.0.0) (2025-07-26)

### Bug Fixes

- update readme with testing concerns ([#109](https://github.com/rancher/terraform-rancher2-aws/issues/109)) ([8450208](https://github.com/rancher/terraform-rancher2-aws/commit/84502086f135bdd844cd940074bbc45ca7b1d7af))

### Miscellaneous Chores

- release 3.0.0 ([6644fea](https://github.com/rancher/terraform-rancher2-aws/commit/6644feaf229ab2d0fad11cfd807e38da3c3fb178))

## [2.0.1](https://github.com/rancher/terraform-rancher2-aws/compare/v2.0.0...v2.0.1) (2025-07-09)

### Bug Fixes

- give each job its own session ([#107](https://github.com/rancher/terraform-rancher2-aws/issues/107)) ([9e4550c](https://github.com/rancher/terraform-rancher2-aws/commit/9e4550cd04550ed4413a5b1939f4d7b1ac09d20e))

## [2.0.0](https://github.com/rancher/terraform-rancher2-aws/compare/v1.2.2...v2.0.0) (2025-07-08)

### ⚠ BREAKING CHANGES

- rewrite the deployment system ([#101](https://github.com/rancher/terraform-rancher2-aws/issues/101))

### Features

- enable rancher helm chart values ([#105](https://github.com/rancher/terraform-rancher2-aws/issues/105)) ([36bf637](https://github.com/rancher/terraform-rancher2-aws/commit/36bf637d286d1776e0bec72dff6996f9a362b9a5))

### Bug Fixes

- enable and verify remote state with example ([#103](https://github.com/rancher/terraform-rancher2-aws/issues/103)) ([3df73bf](https://github.com/rancher/terraform-rancher2-aws/commit/3df73bf72bf1a6b018c35bb40243a2d816959402))
- rewrite the deployment system ([#101](https://github.com/rancher/terraform-rancher2-aws/issues/101)) ([60b1eaa](https://github.com/rancher/terraform-rancher2-aws/commit/60b1eaaff93cbbd1149053abec2d1066c07b96e9))
- use raw file input for reading files ([7d3ec9e](https://github.com/rancher/terraform-rancher2-aws/commit/7d3ec9e7d91cc2fb19598c0e66cb26e0cabcd105))

## [1.2.2](https://github.com/rancher/terraform-rancher2-aws/compare/v1.2.1...v1.2.2) (2025-05-13)

### Bug Fixes

- update the test name ([#95](https://github.com/rancher/terraform-rancher2-aws/issues/95)) ([3aaffa2](https://github.com/rancher/terraform-rancher2-aws/commit/3aaffa21bbd8539c4e06a40515515e0a7ceba9fa))

## [1.2.1](https://github.com/rancher/terraform-rancher2-aws/compare/v1.2.0...v1.2.1) (2025-05-13)

### Bug Fixes

- update connection method ([#93](https://github.com/rancher/terraform-rancher2-aws/issues/93)) ([624c182](https://github.com/rancher/terraform-rancher2-aws/commit/624c182bb30c08bb9a21b9c97a4cd448ac69812c))

## [1.2.0](https://github.com/rancher/terraform-rancher2-aws/compare/v1.1.1...v1.2.0) (2025-04-17)

### Features

- build helm chart, update modules ([#86](https://github.com/rancher/terraform-rancher2-aws/issues/86)) ([8c1226f](https://github.com/rancher/terraform-rancher2-aws/commit/8c1226f6b7defeee2a5f353c9ce8dd9846f443a3))

### Bug Fixes

- add ready check, error log, and manual test ([#87](https://github.com/rancher/terraform-rancher2-aws/issues/87)) ([f00468f](https://github.com/rancher/terraform-rancher2-aws/commit/f00468fe007db503e76f561287913a85685dbe10))
- filter prime releases from testing ([#88](https://github.com/rancher/terraform-rancher2-aws/issues/88)) ([d25e002](https://github.com/rancher/terraform-rancher2-aws/commit/d25e002e9abea4199f5614962e517f8d142a28cc))
- increase max attempts ([#91](https://github.com/rancher/terraform-rancher2-aws/issues/91)) ([851feb9](https://github.com/rancher/terraform-rancher2-aws/commit/851feb95107bbdf67f3e8729576be6f3b0878805))
- remove telemetry from bootstrap ([#84](https://github.com/rancher/terraform-rancher2-aws/issues/84)) ([2a85f76](https://github.com/rancher/terraform-rancher2-aws/commit/2a85f76c2759000a8109d8470f0080ff44906250))
- replace wait with a test for Rancher ([#89](https://github.com/rancher/terraform-rancher2-aws/issues/89)) ([c106e4e](https://github.com/rancher/terraform-rancher2-aws/commit/c106e4ebd332d742229abdc155debaac575e885a))
- serialize tests, increase timing ([#92](https://github.com/rancher/terraform-rancher2-aws/issues/92)) ([210c4ce](https://github.com/rancher/terraform-rancher2-aws/commit/210c4ceddc2d75263d931f5bed831765a71972a7))
- update timeout function and module ([#90](https://github.com/rancher/terraform-rancher2-aws/issues/90)) ([53ca6ea](https://github.com/rancher/terraform-rancher2-aws/commit/53ca6ea592e2018c1cb6de6a90c706e9087ff6a9))

## [1.1.1](https://github.com/rancher/terraform-rancher2-aws/compare/v1.1.0...v1.1.1) (2025-03-27)

### Bug Fixes

- split tests to different runners ([#81](https://github.com/rancher/terraform-rancher2-aws/issues/81)) ([6e320e4](https://github.com/rancher/terraform-rancher2-aws/commit/6e320e4ff58476267cd92ef3f12a6d6cf261135a))
- use deploy path properly ([#83](https://github.com/rancher/terraform-rancher2-aws/issues/83)) ([3671b8d](https://github.com/rancher/terraform-rancher2-aws/commit/3671b8d0ba3741a3e37e578e80b88b910e4edf33))

## [1.1.0](https://github.com/rancher/terraform-rancher2-aws/compare/v1.0.5...v1.1.0) (2025-03-27)

### Features

- enable back ends for sub modules ([b62cde1](https://github.com/rancher/terraform-rancher2-aws/commit/b62cde1cc6dea5e673034489d2360fc1c426aec5))

## [1.0.5](https://github.com/rancher/terraform-rancher2-aws/compare/v1.0.4...v1.0.5) (2025-03-26)

### Bug Fixes

- copy lock file ([#78](https://github.com/rancher/terraform-rancher2-aws/issues/78)) ([907056b](https://github.com/rancher/terraform-rancher2-aws/commit/907056b2f04254330090191e0aec38f3e7c3eac8))

## [1.0.4](https://github.com/rancher/terraform-rancher2-aws/compare/v1.0.3...v1.0.4) (2025-03-26)

### Bug Fixes

- skip initialization when using plugin cache ([#76](https://github.com/rancher/terraform-rancher2-aws/issues/76)) ([9544909](https://github.com/rancher/terraform-rancher2-aws/commit/95449094d2cc030804a9b3622b3575a263ad174b))

## [1.0.3](https://github.com/rancher/terraform-rancher2-aws/compare/v1.0.2...v1.0.3) (2025-03-25)

### Bug Fixes

- plugin cache directory ([#74](https://github.com/rancher/terraform-rancher2-aws/issues/74)) ([d5246ab](https://github.com/rancher/terraform-rancher2-aws/commit/d5246aba674165669afbc258f8ab04928f7d7f3e))

## [1.0.2](https://github.com/rancher/terraform-rancher2-aws/compare/v1.0.1...v1.0.2) (2025-03-25)

### Bug Fixes

- allow for plugin cache ([#71](https://github.com/rancher/terraform-rancher2-aws/issues/71)) ([299b6b1](https://github.com/rancher/terraform-rancher2-aws/commit/299b6b179f4ceaf417698d867779eb1abb40db1e))

## [1.0.1](https://github.com/rancher/terraform-rancher2-aws/compare/v1.0.0...v1.0.1) (2025-03-24)

### Bug Fixes

- allow module plugin cache ([#69](https://github.com/rancher/terraform-rancher2-aws/issues/69)) ([56cb973](https://github.com/rancher/terraform-rancher2-aws/commit/56cb9739f7bd8be0ec2a92ae2826be49d1453bbc))

## [1.0.0](https://github.com/rancher/terraform-rancher2-aws/compare/v0.3.1...v1.0.0) (2025-03-24)

### ⚠ BREAKING CHANGES

- release version one ([#68](https://github.com/rancher/terraform-rancher2-aws/issues/68))

### Features

- release version one ([#68](https://github.com/rancher/terraform-rancher2-aws/issues/68)) ([836ab00](https://github.com/rancher/terraform-rancher2-aws/commit/836ab00bdb7573fcb5b35a5a67c01b2b6ef1f3f4))

### Bug Fixes

- remove version constraints ([#65](https://github.com/rancher/terraform-rancher2-aws/issues/65)) ([ae1f6d3](https://github.com/rancher/terraform-rancher2-aws/commit/ae1f6d3c4c57fcd32353ccb413893e5b6d471dd0))
- update the prep scripts and module versions ([#67](https://github.com/rancher/terraform-rancher2-aws/issues/67)) ([2fe2369](https://github.com/rancher/terraform-rancher2-aws/commit/2fe23696e18934778e858bd6beeb5925879f19cb))

## [0.3.1](https://github.com/rancher/terraform-rancher2-aws/compare/v0.3.0...v0.3.1) (2025-02-10)

### Bug Fixes

- upgrade versions, fix spacing, integration ([#63](https://github.com/rancher/terraform-rancher2-aws/issues/63)) ([084713e](https://github.com/rancher/terraform-rancher2-aws/commit/084713e68b127479a9071722e49438b967ca4ad2))

## [0.3.0](https://github.com/rancher/terraform-rancher2-aws/compare/v0.2.1...v0.3.0) (2025-02-06)

### Features

- ability to use temporary credentials ([#61](https://github.com/rancher/terraform-rancher2-aws/issues/61)) ([ec063b0](https://github.com/rancher/terraform-rancher2-aws/commit/ec063b0553f56daf6c413f6368312c45f0f8587b))
- Test Downstream Clusters ([#54](https://github.com/rancher/terraform-rancher2-aws/issues/54)) ([402f60d](https://github.com/rancher/terraform-rancher2-aws/commit/402f60d31cd4fbd0bbc3a0b1b505a07ad3f9707f))

### Bug Fixes

- add zone back in ([#58](https://github.com/rancher/terraform-rancher2-aws/issues/58)) ([ec3030d](https://github.com/rancher/terraform-rancher2-aws/commit/ec3030dc2d3cbf43ea264f591c2468cb2429fa44))
- enable ambient credentials ([#59](https://github.com/rancher/terraform-rancher2-aws/issues/59)) ([bec03f6](https://github.com/rancher/terraform-rancher2-aws/commit/bec03f68445de4af883052751905d2c663a275ca))
- increase attempts for certificate validation ([#57](https://github.com/rancher/terraform-rancher2-aws/issues/57)) ([7227927](https://github.com/rancher/terraform-rancher2-aws/commit/72279273d476d2dc196a839986a5270020735281))
- retry client connection lost errors ([#60](https://github.com/rancher/terraform-rancher2-aws/issues/60)) ([dd595fd](https://github.com/rancher/terraform-rancher2-aws/commit/dd595fdb2eafb06cc508347955496e356f897a14))
- set configuration environment variable ([#62](https://github.com/rancher/terraform-rancher2-aws/issues/62)) ([950a237](https://github.com/rancher/terraform-rancher2-aws/commit/950a2378048f1a451d96af600816743941a86fc3))
- trigger workflow with new permissions ([#56](https://github.com/rancher/terraform-rancher2-aws/issues/56)) ([903f378](https://github.com/rancher/terraform-rancher2-aws/commit/903f378683750dadd85e5ee85c64f644f658b1f2))

## [0.2.1](https://github.com/rancher/terraform-rancher2-aws/compare/v0.2.0...v0.2.1) (2025-01-13)

### Bug Fixes

- enable automatic testing and refactor tests ([#51](https://github.com/rancher/terraform-rancher2-aws/issues/51)) ([5f3c4e9](https://github.com/rancher/terraform-rancher2-aws/commit/5f3c4e9825306248fae297495b3341b39ffb6911))
- update release please action ([#53](https://github.com/rancher/terraform-rancher2-aws/issues/53)) ([e520b5f](https://github.com/rancher/terraform-rancher2-aws/commit/e520b5fc6e1874611c140b6ff59df58fbc2b3464))

## [0.2.0](https://github.com/rancher/terraform-rancher2-aws/compare/v0.1.0...v0.2.0) (2024-11-13)

### Features

- Basic tests pass ([#13](https://github.com/rancher/terraform-rancher2-aws/issues/13)) ([89b2042](https://github.com/rancher/terraform-rancher2-aws/commit/89b2042a26d910b525cbb68213d3da2e07aaf18b))
- enable node configuration ([#21](https://github.com/rancher/terraform-rancher2-aws/issues/21)) ([3c72409](https://github.com/rancher/terraform-rancher2-aws/commit/3c724091fe8be1c6dd71d62e5bb2a0dbdd367406))

### Bug Fixes

- add a check for the certificate ([#24](https://github.com/rancher/terraform-rancher2-aws/issues/24)) ([0102c75](https://github.com/rancher/terraform-rancher2-aws/commit/0102c75412840c7b3fbbfdc8256ba5696f487b07))
- add log to troubleshoot certificate issue ([#45](https://github.com/rancher/terraform-rancher2-aws/issues/45)) ([ff1dfd9](https://github.com/rancher/terraform-rancher2-aws/commit/ff1dfd9b692e38474db8d25e9d50806ce0877d27))
- add private address to hosts file in example ([#39](https://github.com/rancher/terraform-rancher2-aws/issues/39)) ([a3da708](https://github.com/rancher/terraform-rancher2-aws/commit/a3da7087fcab119e2d8ac24fdca9a0ceafc75a46))
- add rotate certificates to example ([#37](https://github.com/rancher/terraform-rancher2-aws/issues/37)) ([7d068ac](https://github.com/rancher/terraform-rancher2-aws/commit/7d068ac7ddec22f0e2a21f22eb80e2476701a1fb))
- append certificate chain to the certificate ([#49](https://github.com/rancher/terraform-rancher2-aws/issues/49)) ([676ce61](https://github.com/rancher/terraform-rancher2-aws/commit/676ce61716fda2bd09bb54bd9164b830f31b7b90))
- check certificate authorities ([#42](https://github.com/rancher/terraform-rancher2-aws/issues/42)) ([9740017](https://github.com/rancher/terraform-rancher2-aws/commit/97400172e063ac18c3c4c937781b92a38232a7a1))
- check out what is going on with ping ([#44](https://github.com/rancher/terraform-rancher2-aws/issues/44)) ([75bfed0](https://github.com/rancher/terraform-rancher2-aws/commit/75bfed0dc338ae349b7e578cdcce8b632a18c31f))
- create cert manager name space if necessary ([#38](https://github.com/rancher/terraform-rancher2-aws/issues/38)) ([d152d67](https://github.com/rancher/terraform-rancher2-aws/commit/d152d67c949c94891f1b85c868e35c1953646680))
- dependency issues with certificate resources ([#43](https://github.com/rancher/terraform-rancher2-aws/issues/43)) ([50cf1fa](https://github.com/rancher/terraform-rancher2-aws/commit/50cf1fa8bbf6453817efb978d1c6c62c5b5d0398))
- example with cert manager configured ([#30](https://github.com/rancher/terraform-rancher2-aws/issues/30)) ([23988b9](https://github.com/rancher/terraform-rancher2-aws/commit/23988b9300aacfe6cd86d24080ace76d689a2ed0))
- filter access denied messages ([#40](https://github.com/rancher/terraform-rancher2-aws/issues/40)) ([0588255](https://github.com/rancher/terraform-rancher2-aws/commit/0588255238d948b794776a01a3a6bdefa817c315))
- ignore access denied issues from leftovers ([#20](https://github.com/rancher/terraform-rancher2-aws/issues/20)) ([4d6430b](https://github.com/rancher/terraform-rancher2-aws/commit/4d6430babe28f6d66edbd9fea8ab1e591773611c))
- ignore errors on git leaks ([#22](https://github.com/rancher/terraform-rancher2-aws/issues/22)) ([f00980c](https://github.com/rancher/terraform-rancher2-aws/commit/f00980c7e000aa84d2d6908f57f1d44657efcafb))
- install all intermediate certificates ([#48](https://github.com/rancher/terraform-rancher2-aws/issues/48)) ([62f33ad](https://github.com/rancher/terraform-rancher2-aws/commit/62f33adb1b71c7a80dd2d8cdb8523799fac7b058))
- install the intermediate certificate ([#47](https://github.com/rancher/terraform-rancher2-aws/issues/47)) ([a612adb](https://github.com/rancher/terraform-rancher2-aws/commit/a612adb1fa5cd8a9a52f1febb907b7ff0ed076ae))
- issue body format ([#34](https://github.com/rancher/terraform-rancher2-aws/issues/34)) ([c97038a](https://github.com/rancher/terraform-rancher2-aws/commit/c97038a1062e44284d281ab7a405965f6ff99aa2))
- put body in quotes ([#35](https://github.com/rancher/terraform-rancher2-aws/issues/35)) ([e27d266](https://github.com/rancher/terraform-rancher2-aws/commit/e27d2660717c3c000e31e593f0cb4c7d33f290a6))
- quote the parameters ([#36](https://github.com/rancher/terraform-rancher2-aws/issues/36)) ([4df2f7c](https://github.com/rancher/terraform-rancher2-aws/commit/4df2f7c25a8eafbb3781e20fdead88e56b3809f7))
- release test fails properly ([#18](https://github.com/rancher/terraform-rancher2-aws/issues/18)) ([a889fe0](https://github.com/rancher/terraform-rancher2-aws/commit/a889fe09b8e2c969220173d7bb024d7e688c2ec1))
- remove call to get pods ([#27](https://github.com/rancher/terraform-rancher2-aws/issues/27)) ([f54935e](https://github.com/rancher/terraform-rancher2-aws/commit/f54935eb6a1b2e66faed5879d7f47ad93605817b))
- remove workspace from example variables ([#15](https://github.com/rancher/terraform-rancher2-aws/issues/15)) ([5c61a4a](https://github.com/rancher/terraform-rancher2-aws/commit/5c61a4a1d2902b7f0f0ad1c2091a70f0b3899045))
- resolve dependency ([#26](https://github.com/rancher/terraform-rancher2-aws/issues/26)) ([2b04297](https://github.com/rancher/terraform-rancher2-aws/commit/2b042975dd521354d4860cca6cfe0621c589e63f))
- resolve issues checking certificate ([#32](https://github.com/rancher/terraform-rancher2-aws/issues/32)) ([79bed01](https://github.com/rancher/terraform-rancher2-aws/commit/79bed01dc8d03de59ca4bda0e094120ffe0459f2))
- resolve workflow restriction issues ([#31](https://github.com/rancher/terraform-rancher2-aws/issues/31)) ([86ac470](https://github.com/rancher/terraform-rancher2-aws/commit/86ac470552e952c360740439845a0a8385a7c8f1))
- resolve workflow spacing issues ([#33](https://github.com/rancher/terraform-rancher2-aws/issues/33)) ([d16f9c7](https://github.com/rancher/terraform-rancher2-aws/commit/d16f9c7f279abb552eb6bc54eb0be4298835ba22))
- try changing the commands a bit ([#46](https://github.com/rancher/terraform-rancher2-aws/issues/46)) ([60fe407](https://github.com/rancher/terraform-rancher2-aws/commit/60fe407924b7860430c810f6a769156d3e6cc83a))
- try waiting for jobs to complete ([#25](https://github.com/rancher/terraform-rancher2-aws/issues/25)) ([370335d](https://github.com/rancher/terraform-rancher2-aws/commit/370335d284f5e289d7eaa8b61ccd0427f5d7f8ca))
- update requirements ([#17](https://github.com/rancher/terraform-rancher2-aws/issues/17)) ([d17b659](https://github.com/rancher/terraform-rancher2-aws/commit/d17b65910ae4631d33acfa9c9f73e414b53dc35e))
- update the run test documentation ([#19](https://github.com/rancher/terraform-rancher2-aws/issues/19)) ([bb14976](https://github.com/rancher/terraform-rancher2-aws/commit/bb1497659c23fe35190f7fbac0a863bdc336b39a))
- upgrade dependencies ([#16](https://github.com/rancher/terraform-rancher2-aws/issues/16)) ([448cb71](https://github.com/rancher/terraform-rancher2-aws/commit/448cb71fcabd0cf1b9b776573065e98fa628e01c))
- use a real certificate ([#41](https://github.com/rancher/terraform-rancher2-aws/issues/41)) ([eb61ef6](https://github.com/rancher/terraform-rancher2-aws/commit/eb61ef6a61dbf80f91bd6e28745ca048b0d40be6))
- use real certificates ([#23](https://github.com/rancher/terraform-rancher2-aws/issues/23)) ([f2dd38a](https://github.com/rancher/terraform-rancher2-aws/commit/f2dd38a322a4dba7981e429637bae2195a4730a9))

## 0.1.0 (2024-06-25)

### Features

- implement high availability cluster ([#2](https://github.com/rancher/terraform-rancher2-aws/issues/2)) ([4b0cd8f](https://github.com/rancher/terraform-rancher2-aws/commit/4b0cd8fc8958d55baaa00a39d9aeed904985fd62))

### Bug Fixes

- bump integrations/github from 6.2.1 to 6.2.2 ([#3](https://github.com/rancher/terraform-rancher2-aws/issues/3)) ([69b6b90](https://github.com/rancher/terraform-rancher2-aws/commit/69b6b900c47fa43a7acd7c06aad0cbfe160d665a))
- use new release-please location ([#5](https://github.com/rancher/terraform-rancher2-aws/issues/5)) ([731ec1b](https://github.com/rancher/terraform-rancher2-aws/commit/731ec1b5d2e8a1254b8ff22735fbe5c8542219f6))
