# Changelog

## [1.25.2](https://github.com/demeesterroeland/CarSharing/compare/v1.25.1...v1.25.2) (2026-12-26)


### 🐛 Bug fixes

* show the right year, language, location and page ([#435](https://github.com/demeesterroeland/CarSharing/issues/435)) ([11f0cc2](https://github.com/demeesterroeland/CarSharing/commit/11f0cc29376543c5bceb61f56d07d1e421e16773))

## [1.25.1](https://github.com/demeesterroeland/CarSharing/compare/v1.25.0...v1.25.1) (2026-12-26)


### 🐛 Bug fixes

* **trips:** keep the original price when a saved trip is edited ([09ca5f0](https://github.com/demeesterroeland/CarSharing/commit/09ca5f060bbfa32655c5ecf428ed3dd3e4470c3d))
* **trips:** keep the original price when a saved trip is edited ([5f97ef5](https://github.com/demeesterroeland/CarSharing/commit/5f97ef5d41d964356baf66ddd3de831240a0ec0c)), closes [#432](https://github.com/demeesterroeland/CarSharing/issues/432)
* **trips:** show the right amount directly after a change of car ([d74759b](https://github.com/demeesterroeland/CarSharing/commit/d74759bddb398692336ca85f60d0f975e3839e23))

## [1.25.0](https://github.com/demeesterroeland/CarSharing/compare/v1.24.0...v1.25.0) (2026-12-25)


### ✨ New features

* **settlement:** block changes in a locked year and log changes ([#430](https://github.com/demeesterroeland/CarSharing/issues/430)) ([381b1ae](https://github.com/demeesterroeland/CarSharing/commit/381b1aead539ee5a0c047786fc14816106a56404))

## [1.24.0](https://github.com/demeesterroeland/CarSharing/compare/v1.23.2...v1.24.0) (2026-12-24)


### ✨ New features

* **offline:** enter new trips without a connection ([#424](https://github.com/demeesterroeland/CarSharing/issues/424)) ([9a72f03](https://github.com/demeesterroeland/CarSharing/commit/9a72f03643de2701fb2f18d8b167380ddcb83ae5))
* **owner:** let a car's owner change the driver of a trip or fill-up ([#428](https://github.com/demeesterroeland/CarSharing/issues/428)) ([a425ba3](https://github.com/demeesterroeland/CarSharing/commit/a425ba32b0ed2e3d35809eb953cc747df4a27718))


### 🐛 Bug fixes

* **api:** check who an entry is for and save a resent entry only once ([#425](https://github.com/demeesterroeland/CarSharing/issues/425)) ([4f94212](https://github.com/demeesterroeland/CarSharing/commit/4f94212c7bf7f25a94cf46da9b4fee032ea1c0ef))

## [1.23.2](https://github.com/demeesterroeland/CarSharing/compare/v1.23.1...v1.23.2) (2026-12-24)


### 🐛 Bug fixes

* **offline:** keep queued changes until the server has judged them ([#419](https://github.com/demeesterroeland/CarSharing/issues/419)) ([9720252](https://github.com/demeesterroeland/CarSharing/commit/972025228e75c40937c8487d068f7136c3c8d660))

## [1.23.1](https://github.com/demeesterroeland/CarSharing/compare/v1.23.0...v1.23.1) (2026-12-23)


### 🐛 Bug fixes

* **tenant:** let emailed links open the tenant's own site ([#415](https://github.com/demeesterroeland/CarSharing/issues/415)) ([52bb22c](https://github.com/demeesterroeland/CarSharing/commit/52bb22c41d1a18e30ebe4a4634704234305cbdf2))

## [1.23.0](https://github.com/demeesterroeland/CarSharing/compare/v1.22.1...v1.23.0) (2026-12-23)


### ✨ New features

* **trips:** suggest the odometer readings per car ([#412](https://github.com/demeesterroeland/CarSharing/issues/412)) ([150b7fa](https://github.com/demeesterroeland/CarSharing/commit/150b7fa88fd952b73d027ffe9a5366e5acb0da35))


### 🐛 Bug fixes

* **tenant:** choose the tenant by host only ([#414](https://github.com/demeesterroeland/CarSharing/issues/414)) ([1c46220](https://github.com/demeesterroeland/CarSharing/commit/1c4622087e64309e6b33750811f0a7fe481c6e1d))

## [1.22.1](https://github.com/demeesterroeland/CarSharing/compare/v1.22.0...v1.22.1) (2026-12-23)


### 🐛 Bug fixes

* **dashboard:** request the settlement only for owners ([#406](https://github.com/demeesterroeland/CarSharing/issues/406)) ([0bb286c](https://github.com/demeesterroeland/CarSharing/commit/0bb286c4dbd9ef1b645dcd8911129c2b0c9cd2c1)), closes [#403](https://github.com/demeesterroeland/CarSharing/issues/403)
* **deps:** upgrade Next.js and other packages with known vulnerabilities ([#411](https://github.com/demeesterroeland/CarSharing/issues/411)) ([4521f7d](https://github.com/demeesterroeland/CarSharing/commit/4521f7dafac90c0ed67235f960993e73c1087c8d)), closes [#408](https://github.com/demeesterroeland/CarSharing/issues/408)
* **trips:** save the address that is shown on the screen ([#405](https://github.com/demeesterroeland/CarSharing/issues/405)) ([85a4e52](https://github.com/demeesterroeland/CarSharing/commit/85a4e5201efa8d4570b4920dcc19c46907deb3ef))

## [1.22.0](https://github.com/demeesterroeland/CarSharing/compare/v1.21.2...v1.22.0) (2026-12-23)


### ✨ New features

* **fuel:** select the whole amount or liters value on first tap ([35b1ea5](https://github.com/demeesterroeland/CarSharing/commit/35b1ea5f6bc229d2fb486e4d478282f5751ddd07))
* **fuel:** select the whole amount or liters value on first tap ([a37fce4](https://github.com/demeesterroeland/CarSharing/commit/a37fce4ff0642e74cd1d2398e45ef968c1408593)), closes [#391](https://github.com/demeesterroeland/CarSharing/issues/391)


### 🐛 Bug fixes

* **ci:** use dynamic repository owner for GHCR image publishing ([370ee2e](https://github.com/demeesterroeland/CarSharing/commit/370ee2e3634b830e3083bb07a78ef73025140f25))
* **docker:** use Node http module for container healthcheck ([ccc173c](https://github.com/demeesterroeland/CarSharing/commit/ccc173ca01ffef2ffb3a7d5b86f4b7f71094d0c7))
* **i18n:** avoid the hydration error when the app is in English ([#402](https://github.com/demeesterroeland/CarSharing/issues/402)) ([8fc7418](https://github.com/demeesterroeland/CarSharing/commit/8fc74186176835b37959dfff67e74ad3009d58af)), closes [#392](https://github.com/demeesterroeland/CarSharing/issues/392)
* **location:** show the pin when GPS is faster than the map ([271564f](https://github.com/demeesterroeland/CarSharing/commit/271564f740d2071aab87e58c7bc2e41a75995fa5))
* **location:** show the pin when GPS is faster than the map ([d5b20f5](https://github.com/demeesterroeland/CarSharing/commit/d5b20f5049b3daecd82c294bab7fb20d28ace88a)), closes [#390](https://github.com/demeesterroeland/CarSharing/issues/390)
* **location:** use OpenStreetMap tiles and translate map texts ([#389](https://github.com/demeesterroeland/CarSharing/issues/389)) ([1483c87](https://github.com/demeesterroeland/CarSharing/commit/1483c871e1913a72bb3df5bcfffaa3f7b8a48fc6))

## [1.21.2](https://github.com/demeesterroel/CarSharing/compare/v1.21.1...v1.21.2) (2026-08-09)


### 🐛 Bug fixes

* **auth:** extract tenant slug from request headers in login route ([9df088b](https://github.com/demeesterroel/CarSharing/commit/9df088b80d918f6d4391330e6dfc4e2b47c129fa))
* **ci:** GHCR-only Docker build — remove all Docker Hub steps ([e0d6690](https://github.com/demeesterroel/CarSharing/commit/e0d66900db5dc752947ac83ed03e443c35331c94))
* **ci:** make Docker Hub push optional, GHCR always succeeds ([2c74d43](https://github.com/demeesterroel/CarSharing/commit/2c74d433113f6297d010e7b1d1a932dec393b0d7))
* **ci:** push Docker image to both Docker Hub and GHCR ([71456f9](https://github.com/demeesterroel/CarSharing/commit/71456f9aa8f47c21babe65b1fe70be6b6c32330d))
* **ci:** trigger Docker build on tag push instead of release event ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([0e7939d](https://github.com/demeesterroel/CarSharing/commit/0e7939d45b681da15db17e6e0c572090199aeb8e))
* **tenant:** auto-detect tenant slug from x-tenant-slug header in getDb() ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([e715b72](https://github.com/demeesterroel/CarSharing/commit/e715b72d4d9bc5196c84fac3634dd6d622efd0f2))
* **tenant:** propagate tenant context via AsyncLocalStorage for robust standalone getDb() resolution ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([eec5c63](https://github.com/demeesterroel/CarSharing/commit/eec5c63949707979dc59febd1e338485131389ca))
* **tenant:** wrap /api/me in runWithTenant() and default new people theme to mono ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([514c44e](https://github.com/demeesterroel/CarSharing/commit/514c44e7cf515869860df7ecbdc29945381631b3))

## [1.21.1](https://github.com/demeesterroel/CarSharing/compare/v1.21.0...v1.21.1) (2026-08-09)


### ✨ New features

* **demo:** add wilrijk.coop.localhost alias pointing to antwerp tenant ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([d536d28](https://github.com/demeesterroel/CarSharing/commit/d536d28fd50ae515bf4cc646d4ee9f0c467be1a3))
* **multi-tenant:** add Drupal-style tenants.json site mapping ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([d814f51](https://github.com/demeesterroel/CarSharing/commit/d814f51fbe67426be9f313dd35826faef1737eea))
* **tenant:** pass x-tenant-name header per host alias for per-URL display names ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([2ba2506](https://github.com/demeesterroel/CarSharing/commit/2ba2506af75f83069c38da02bdb8470039f787dc))


### 🐛 Bug fixes

* **auth:** use x-tenant-slug header in login route to select correct tenant DB ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([60029cc](https://github.com/demeesterroel/CarSharing/commit/60029cc2c09d62b3a5d3afc3e71ce0cddd518401))
* **ci:** fix Docker Hub login in docker.yml ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([61cfc66](https://github.com/demeesterroel/CarSharing/commit/61cfc660867987f6defc1b28b7ee628a707dcd20))
* **ci:** use GITHUB_TOKEN for release-please workflow ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([c06c17e](https://github.com/demeesterroel/CarSharing/commit/c06c17e98c11c36475738ad5798eafa1e8123f59))
* **env:** add missing RESEND_API_KEY to envSchema to fix production build ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([82cd696](https://github.com/demeesterroel/CarSharing/commit/82cd696b6296ece58775330e47b48e1a809f95f5))
* **login:** hide slug badge when tenant has a configured name ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([ef950e9](https://github.com/demeesterroel/CarSharing/commit/ef950e95f4726b506b6df69f0294d1f251aa3b13))
* **tenants-config:** fall back to tenants.example.json at runtime ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([2ba0379](https://github.com/demeesterroel/CarSharing/commit/2ba0379a8170c1f5352d4d5dbc191b7a1539b7ba))
* **tenants-config:** support Edge Runtime (middleware) via NEXT_PUBLIC_TENANTS_CONFIG env var ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([b38a5ee](https://github.com/demeesterroel/CarSharing/commit/b38a5ee945747b9d4cc91f39196e691e0d08c318))
* **tenant:** treat autodelen host as primary tenant domain ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([1a7b609](https://github.com/demeesterroel/CarSharing/commit/1a7b609516216ff0cbf2e92aadbc09218c740d56))


### 📖 Documentation

* add multi-tenant developer and operator guide ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([dd2cbd3](https://github.com/demeesterroel/CarSharing/commit/dd2cbd3dc63740a28594c8ee8fd3d5f5bea4daf6))

## [1.21.0](https://github.com/demeesterroel/CarSharing/compare/v1.20.0...v1.21.0) (2026-08-09)


### ✨ New features

* **admin:** copy invite link sends full welcome message ([#371](https://github.com/demeesterroel/CarSharing/issues/371)) ([271154d](https://github.com/demeesterroel/CarSharing/commit/271154d3942053378f6040bb184ece99d09b0ff2))
* **calendar:** show one-time toast nudging users to subscribe to calendar ([#372](https://github.com/demeesterroel/CarSharing/issues/372)) ([da01b7e](https://github.com/demeesterroel/CarSharing/commit/da01b7e38f3f192865bbd4779fd66a022a519cc3))
* **demo:** add wilrijk.coop.localhost alias pointing to antwerp tenant ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([d536d28](https://github.com/demeesterroel/CarSharing/commit/d536d28fd50ae515bf4cc646d4ee9f0c467be1a3))
* **multi-tenant:** add Drupal-style tenants.json site mapping ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([d814f51](https://github.com/demeesterroel/CarSharing/commit/d814f51fbe67426be9f313dd35826faef1737eea))
* **multi-tenant:** allow running in multi-tenant mode ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([#380](https://github.com/demeesterroel/CarSharing/issues/380)) ([fda2ec3](https://github.com/demeesterroel/CarSharing/commit/fda2ec37092b5fa872c2d7836e3d3ba364fc4529))
* **notifications:** in-app notifications with two-block prefs ([#358](https://github.com/demeesterroel/CarSharing/issues/358)) ([#376](https://github.com/demeesterroel/CarSharing/issues/376)) ([7b2b36f](https://github.com/demeesterroel/CarSharing/commit/7b2b36f9ff8cde294ec937d377733f455a18a30f))
* **notify:** email admins when non-admin user mutates data ([#98](https://github.com/demeesterroel/CarSharing/issues/98)) ([#369](https://github.com/demeesterroel/CarSharing/issues/369)) ([154c5a7](https://github.com/demeesterroel/CarSharing/commit/154c5a742da6a26fbe2f9b7d0ec0bb65dc15fbbf))
* **tenant:** pass x-tenant-name header per host alias for per-URL display names ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([2ba2506](https://github.com/demeesterroel/CarSharing/commit/2ba2506af75f83069c38da02bdb8470039f787dc))


### 🐛 Bug fixes

* **auth:** use x-tenant-slug header in login route to select correct tenant DB ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([60029cc](https://github.com/demeesterroel/CarSharing/commit/60029cc2c09d62b3a5d3afc3e71ce0cddd518401))
* **ci:** fix Docker Hub login in docker.yml ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([61cfc66](https://github.com/demeesterroel/CarSharing/commit/61cfc660867987f6defc1b28b7ee628a707dcd20))
* **ci:** use GITHUB_TOKEN for release-please workflow ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([c06c17e](https://github.com/demeesterroel/CarSharing/commit/c06c17e98c11c36475738ad5798eafa1e8123f59))
* **env:** add missing RESEND_API_KEY to envSchema to fix production build ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([82cd696](https://github.com/demeesterroel/CarSharing/commit/82cd696b6296ece58775330e47b48e1a809f95f5))
* **login:** hide slug badge when tenant has a configured name ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([ef950e9](https://github.com/demeesterroel/CarSharing/commit/ef950e95f4726b506b6df69f0294d1f251aa3b13))
* **tenants-config:** fall back to tenants.example.json at runtime ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([2ba0379](https://github.com/demeesterroel/CarSharing/commit/2ba0379a8170c1f5352d4d5dbc191b7a1539b7ba))
* **tenants-config:** support Edge Runtime (middleware) via NEXT_PUBLIC_TENANTS_CONFIG env var ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([b38a5ee](https://github.com/demeesterroel/CarSharing/commit/b38a5ee945747b9d4cc91f39196e691e0d08c318))
* **tenant:** treat autodelen host as primary tenant domain ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([1a7b609](https://github.com/demeesterroel/CarSharing/commit/1a7b609516216ff0cbf2e92aadbc09218c740d56))


### 📖 Documentation

* add multi-tenant developer and operator guide ([#379](https://github.com/demeesterroel/CarSharing/issues/379)) ([dd2cbd3](https://github.com/demeesterroel/CarSharing/commit/dd2cbd3dc63740a28594c8ee8fd3d5f5bea4daf6))

## [1.20.0](https://github.com/demeesterroel/CarSharing/compare/v1.19.4...v1.20.0) (2026-06-09)


### ✨ New features

* **admin:** add-member FAB on /admin/members ([#361](https://github.com/demeesterroel/CarSharing/issues/361)) ([9a25fc4](https://github.com/demeesterroel/CarSharing/commit/9a25fc4d8df1fcb8570b69e70bac5f397feebcdb))
* **reservations:** optional start/end times (half/multi-day) ([#191](https://github.com/demeesterroel/CarSharing/issues/191)) ([#363](https://github.com/demeesterroel/CarSharing/issues/363)) ([c72110a](https://github.com/demeesterroel/CarSharing/commit/c72110a9c3f9a57363d35cc433b66685297da6a3))


### 🐛 Bug fixes

* **auth:** log revoked sessions out client-side ([#284](https://github.com/demeesterroel/CarSharing/issues/284)) ([#365](https://github.com/demeesterroel/CarSharing/issues/365)) ([ec5e64d](https://github.com/demeesterroel/CarSharing/commit/ec5e64d20cfb8aec479a3560383c4e8bdc64f554))
* **cloak:** correct admin-area access for cloaked sessions ([#179](https://github.com/demeesterroel/CarSharing/issues/179)) ([#366](https://github.com/demeesterroel/CarSharing/issues/366)) ([708f79a](https://github.com/demeesterroel/CarSharing/commit/708f79a10fb5297be36470f990dfe1a30921ec5a))

## [1.19.4](https://github.com/demeesterroel/CarSharing/compare/v1.19.3...v1.19.4) (2026-06-05)

### 🐛 Bug fixes

- **reservations:** editing re-opens for approval; clear stale GCal RSVP ([#2](https://github.com/demeesterroel/CarSharing/issues/2)) ([#354](https://github.com/demeesterroel/CarSharing/issues/354)) ([a988d2e](https://github.com/demeesterroel/CarSharing/commit/a988d2e0d15b193c2fcac357faba8145de2bc151))

## [1.19.3](https://github.com/demeesterroel/CarSharing/compare/v1.19.2...v1.19.3) (2026-06-04)

### 🐛 Bug fixes

- **calendar:** converge reject to GCal + poll reservations for webhook changes ([#350](https://github.com/demeesterroel/CarSharing/issues/350)) ([#351](https://github.com/demeesterroel/CarSharing/issues/351)) ([ab07f88](https://github.com/demeesterroel/CarSharing/commit/ab07f8887fe802debd767cf557d875e362c95c3e))

## [1.19.2](https://github.com/demeesterroel/CarSharing/compare/v1.19.1...v1.19.2) (2026-06-04)

### 🐛 Bug fixes

- **calendar:** backfill reconciles existing events, not only missing ([#347](https://github.com/demeesterroel/CarSharing/issues/347)) ([#348](https://github.com/demeesterroel/CarSharing/issues/348)) ([800131a](https://github.com/demeesterroel/CarSharing/commit/800131af305118558ad9917808b6e9022b13ad2c))

## [1.19.1](https://github.com/demeesterroel/CarSharing/compare/v1.19.0...v1.19.1) (2026-06-04)

### 🐛 Bug fixes

- **calendar:** visually mark confirmed events (✓ title + green) ([#344](https://github.com/demeesterroel/CarSharing/issues/344)) ([#345](https://github.com/demeesterroel/CarSharing/issues/345)) ([063b0aa](https://github.com/demeesterroel/CarSharing/commit/063b0aa297df7be4bc1254f0ef25046be424d67b))

## [1.19.0](https://github.com/demeesterroel/CarSharing/compare/v1.18.0...v1.19.0) (2026-06-04)

### ✨ New features

- **calendar:** persistent 2-way sync log + admin viewer ([#338](https://github.com/demeesterroel/CarSharing/issues/338)) ([#342](https://github.com/demeesterroel/CarSharing/issues/342)) ([b3ef5cb](https://github.com/demeesterroel/CarSharing/commit/b3ef5cb55e6e5d4cf7a807758bcd8635fb3f0ec0))

### 🐛 Bug fixes

- **calendar:** allow Google webhook through proxy auth ([#339](https://github.com/demeesterroel/CarSharing/issues/339)) ([#340](https://github.com/demeesterroel/CarSharing/issues/340)) ([0da7d30](https://github.com/demeesterroel/CarSharing/commit/0da7d3090b9d0022c452523b400735f79d4f8f9a))
- **calendar:** converge confirm in both sync directions, uninvite owner ([#337](https://github.com/demeesterroel/CarSharing/issues/337)) ([#343](https://github.com/demeesterroel/CarSharing/issues/343)) ([273d60c](https://github.com/demeesterroel/CarSharing/commit/273d60c63b65ebbff3b4d704fc36af46f544f8df))

## [1.18.0](https://github.com/demeesterroel/CarSharing/compare/v1.17.2...v1.18.0) (2026-06-04)

### ✨ New features

- **auth:** inline request-reset-link on /login ([#281](https://github.com/demeesterroel/CarSharing/issues/281)) ([#335](https://github.com/demeesterroel/CarSharing/issues/335)) ([dcbddb3](https://github.com/demeesterroel/CarSharing/commit/dcbddb39b9fb7fa488423eb7b688f697718cf56e))
- **expenses:** allow attaching a receipt photo to costs ([#329](https://github.com/demeesterroel/CarSharing/issues/329)) ([75121d1](https://github.com/demeesterroel/CarSharing/commit/75121d1bcb62df85271713d77bb48b8aa397ee0f))
- **pwa:** elastic pull-to-refresh — gear indicator + fixed header ([#332](https://github.com/demeesterroel/CarSharing/issues/332)) ([#336](https://github.com/demeesterroel/CarSharing/issues/336)) ([5990410](https://github.com/demeesterroel/CarSharing/commit/5990410aa3450ecbe02abfe007b69cf2cac9378e))
- **pwa:** pull-to-refresh hard reload when installed as a PWA ([#330](https://github.com/demeesterroel/CarSharing/issues/330)) ([ccbcf7d](https://github.com/demeesterroel/CarSharing/commit/ccbcf7dcae600f4c23037d14329bcf3ff94184e9))

### 🐛 Bug fixes

- **auth:** issue CSRF token once instead of rotating it on every /api/me ([#334](https://github.com/demeesterroel/CarSharing/issues/334)) ([99d0eb9](https://github.com/demeesterroel/CarSharing/commit/99d0eb9568a0d9c3c77daf1ddc60fca7b6a97888)), closes [#333](https://github.com/demeesterroel/CarSharing/issues/333)
- **forms:** open native date picker in mono theme date field ([#331](https://github.com/demeesterroel/CarSharing/issues/331)) ([da69e37](https://github.com/demeesterroel/CarSharing/commit/da69e37dec6c1981b03414dc6345759d1c634427)), closes [#328](https://github.com/demeesterroel/CarSharing/issues/328)
- **location:** robust Leaflet map init in modal (ResizeObserver instead of fixed timeout) ([#327](https://github.com/demeesterroel/CarSharing/issues/327)) ([7fa7c34](https://github.com/demeesterroel/CarSharing/commit/7fa7c34229184b1a20398ee4fdf7d4555b6f1862))
- **ui:** key edit forms by entity id to prevent stale form on reopen ([#325](https://github.com/demeesterroel/CarSharing/issues/325)) ([a038490](https://github.com/demeesterroel/CarSharing/commit/a0384909b4246ce813c81935b4f6595239e25ea0)), closes [#321](https://github.com/demeesterroel/CarSharing/issues/321)

## [1.17.2](https://github.com/demeesterroel/CarSharing/compare/v1.17.1...v1.17.2) (2026-06-02)

### 🐛 Bug fixes

- **api:** require authentication on reservation create + public GET endpoints ([#306](https://github.com/demeesterroel/CarSharing/issues/306)) ([#314](https://github.com/demeesterroel/CarSharing/issues/314)) ([ce73a1c](https://github.com/demeesterroel/CarSharing/commit/ce73a1c38265368558569f01ea1eaa925998997d))

### 📖 Documentation

- **security:** add access-control (ACL) reference table, link from SECURITY-AUDIT ([#311](https://github.com/demeesterroel/CarSharing/issues/311)) ([0bfba47](https://github.com/demeesterroel/CarSharing/commit/0bfba47778290ced40fdbc76867a4aa5b70b66a3))
- **test-coverage:** refresh overview (547 unit / 53 e2e) ([#303](https://github.com/demeesterroel/CarSharing/issues/303)) ([f9596a6](https://github.com/demeesterroel/CarSharing/commit/f9596a6593983c2cd32445682e88fa60e594e405))

## [1.17.1](https://github.com/demeesterroel/CarSharing/compare/v1.17.0...v1.17.1) (2026-06-02)

### 🐛 Bug fixes

- **auth:** single password toggle on invite form, skip eye in tab order ([#300](https://github.com/demeesterroel/CarSharing/issues/300)) ([e050e59](https://github.com/demeesterroel/CarSharing/commit/e050e59d4f6f47ba40aba2f23ed187a17b46e12c))

## [1.17.0](https://github.com/demeesterroel/CarSharing/compare/v1.16.1...v1.17.0) (2026-06-02)

### ✨ New features

- **admin:** send invite link by email + fix magic-link SameSite ([#299](https://github.com/demeesterroel/CarSharing/issues/299)) ([7768326](https://github.com/demeesterroel/CarSharing/commit/77683262bc96bf42d9ab6e4ecf291a69b4f237e8))
- **auth:** magic-link sign-in on /login + Resend mail transport ([#296](https://github.com/demeesterroel/CarSharing/issues/296)) ([78d6110](https://github.com/demeesterroel/CarSharing/commit/78d6110929d61d1d454831adb745b2b8eec05c73))
- **forms:** show edit forms read-only when user lacks edit permission ([#297](https://github.com/demeesterroel/CarSharing/issues/297)) ([67c99a1](https://github.com/demeesterroel/CarSharing/commit/67c99a121ea316a6a33f407463d9e4b959f812a3)), closes [#172](https://github.com/demeesterroel/CarSharing/issues/172)
- **owner:** collapsible coverage card + costs/fuel as negative red ([#298](https://github.com/demeesterroel/CarSharing/issues/298)) ([a9ec7e7](https://github.com/demeesterroel/CarSharing/commit/a9ec7e737c31ac7b061acf29fa9eae5d825a0515)), closes [#182](https://github.com/demeesterroel/CarSharing/issues/182)

### 📖 Documentation

- add RELEASING.md (release-please merge-timing policy) ([#292](https://github.com/demeesterroel/CarSharing/issues/292)) ([a488a11](https://github.com/demeesterroel/CarSharing/commit/a488a1166bbabdc1023f769d1c0a2e4383a9bc51))

## [1.16.1](https://github.com/demeesterroel/CarSharing/compare/v1.16.0...v1.16.1) (2026-06-01)

### 🐛 Bug fixes

- **admin:** prevent password managers autofilling Google settings fields ([#288](https://github.com/demeesterroel/CarSharing/issues/288)) ([1ce377b](https://github.com/demeesterroel/CarSharing/commit/1ce377b85177bf62f8c1bbd9078524f86e9833b8)), closes [#287](https://github.com/demeesterroel/CarSharing/issues/287)

## [1.16.0](https://github.com/demeesterroel/CarSharing/compare/v1.15.0...v1.16.0) (2026-06-01)

### ✨ New features

- **admin:** revoke a member's sessions from /admin/members ([#266](https://github.com/demeesterroel/CarSharing/issues/266)) ([#285](https://github.com/demeesterroel/CarSharing/issues/285)) ([c4e9a5f](https://github.com/demeesterroel/CarSharing/commit/c4e9a5febdd3a88f8cef34ba6f37c73bc7e251f3))
- **auth:** disable /forgot with 'not available yet' notice until mail transport ([#283](https://github.com/demeesterroel/CarSharing/issues/283)) ([fb619ad](https://github.com/demeesterroel/CarSharing/commit/fb619ad4d7f13db98befd2115451a3be7d8ecfa3)), closes [#282](https://github.com/demeesterroel/CarSharing/issues/282)
- **auth:** session revocation ([#266](https://github.com/demeesterroel/CarSharing/issues/266)) + self-service password reset / magic link ([#267](https://github.com/demeesterroel/CarSharing/issues/267)) ([#270](https://github.com/demeesterroel/CarSharing/issues/270)) ([3ebf95e](https://github.com/demeesterroel/CarSharing/commit/3ebf95e17fce227ed9b8698587df874704e22e97))
- **owner:** show potential duplicate trips in inbox ([#276](https://github.com/demeesterroel/CarSharing/issues/276)) ([5ff98ba](https://github.com/demeesterroel/CarSharing/commit/5ff98ba6fb49bceeaa0aa43ecc5f3837e508c312))
- **theme:** mono as default theme ([#263](https://github.com/demeesterroel/CarSharing/issues/263)) + /user redirect ([#279](https://github.com/demeesterroel/CarSharing/issues/279)) ([3be85ee](https://github.com/demeesterroel/CarSharing/commit/3be85ee2fc21dccbffcbeb94bad0c5d3f113a6c0))

### 🐛 Bug fixes

- **auth:** make /forgot and /reset guest-only (redirect logged-in users) ([#280](https://github.com/demeesterroel/CarSharing/issues/280)) ([a3164be](https://github.com/demeesterroel/CarSharing/commit/a3164befe82b7f956a5cbb30016f51facf331fd1)), closes [#275](https://github.com/demeesterroel/CarSharing/issues/275)
- **e2e:** target reservation confirm button by id to kill approve flake ([#274](https://github.com/demeesterroel/CarSharing/issues/274)) ([2daac88](https://github.com/demeesterroel/CarSharing/commit/2daac888ce904f06ae87d67ac7935a3e76327d43))
- **payments:** redesign admin page to match app UX patterns ([#273](https://github.com/demeesterroel/CarSharing/issues/273)) ([308feda](https://github.com/demeesterroel/CarSharing/commit/308fedaccaa73b4d89930719badc116b316ffe65)), closes [#265](https://github.com/demeesterroel/CarSharing/issues/265)

### 📖 Documentation

- add full feature/test coverage overview ([#224](https://github.com/demeesterroel/CarSharing/issues/224)) ([#260](https://github.com/demeesterroel/CarSharing/issues/260)) ([e1517fe](https://github.com/demeesterroel/CarSharing/commit/e1517fe1982328010a647445d31561f830704612))

## [1.15.0](https://github.com/demeesterroel/CarSharing/compare/v1.14.3...v1.15.0) (2026-05-26)

### ✨ New features

- **settlement:** show already-paid amount in settlement message ([#253](https://github.com/demeesterroel/CarSharing/issues/253)) ([db1b2d2](https://github.com/demeesterroel/CarSharing/commit/db1b2d2093b1f1b265f4ee68821e1726d9e092f3)), closes [#249](https://github.com/demeesterroel/CarSharing/issues/249)

### 🐛 Bug fixes

- **calendar:** run delta sync on every renew call, not only on channel rotation ([#255](https://github.com/demeesterroel/CarSharing/issues/255)) ([591e237](https://github.com/demeesterroel/CarSharing/commit/591e237a26933e320d8e6bf4da77f8490ffcf068)), closes [#254](https://github.com/demeesterroel/CarSharing/issues/254)
- **e2e:** make all 39 Playwright tests pass against prod server ([#250](https://github.com/demeesterroel/CarSharing/issues/250)) ([96b37f8](https://github.com/demeesterroel/CarSharing/commit/96b37f8f327e9c03360cbebb42ab59f7e971b504))

## [1.14.3](https://github.com/demeesterroel/CarSharing/compare/v1.14.2...v1.14.3) (2026-05-25)

### 🐛 Bug fixes

- **settlement:** show sign on individual payment amounts in list ([#247](https://github.com/demeesterroel/CarSharing/issues/247)) ([72245ad](https://github.com/demeesterroel/CarSharing/commit/72245adc7519753a9c53a55cf5082132f9b1cad5))

## [1.14.2](https://github.com/demeesterroel/CarSharing/compare/v1.14.1...v1.14.2) (2026-05-25)

### 🐛 Bug fixes

- **settlement:** use net payments for step-1 paid/open annotation ([#245](https://github.com/demeesterroel/CarSharing/issues/245)) ([b664c36](https://github.com/demeesterroel/CarSharing/commit/b664c36f42f5ab06926c398cb1291b3e48822b03))

## [1.14.1](https://github.com/demeesterroel/CarSharing/compare/v1.14.0...v1.14.1) (2026-05-25)

### 🐛 Bug fixes

- **calendar:** remove duplicate '+ Reservering toevoegen' button from upcoming section ([5b3f5b4](https://github.com/demeesterroel/CarSharing/commit/5b3f5b4d9a01220cccffe31067e0105a86cc875e))

## [1.14.0](https://github.com/demeesterroel/CarSharing/compare/v1.13.3...v1.14.0) (2026-05-25)

### ✨ New features

- **user:** add hint below email field explaining calendar invite use ([7432343](https://github.com/demeesterroel/CarSharing/commit/743234366c6c83e3114e9e4fe417a3dea3710517))

## [1.13.3](https://github.com/demeesterroel/CarSharing/compare/v1.13.2...v1.13.3) (2026-05-25)

### 🐛 Bug fixes

- **calendar:** handle paginated full sync in listEventsDelta ([18ed5b4](https://github.com/demeesterroel/CarSharing/commit/18ed5b4b2756f00530303c5c4c2f5d2ffc0f9bb4))

## [1.13.2](https://github.com/demeesterroel/CarSharing/compare/v1.13.1...v1.13.2) (2026-05-25)

### 🐛 Bug fixes

- **auth:** add calendar-renew and calendar-id to public paths ([d8b28b3](https://github.com/demeesterroel/CarSharing/commit/d8b28b36b515beb43b2fdc139b028fa4f03e5cee))

## [1.13.1](https://github.com/demeesterroel/CarSharing/compare/v1.13.0...v1.13.1) (2026-05-25)

### 🐛 Bug fixes

- **calendar:** cast accessRole — not in googleapis Schema$Calendar types ([98cd798](https://github.com/demeesterroel/CarSharing/commit/98cd79826977e4e80c03e4244417a155b5c58000))
- **calendar:** diagnostic messages for test connection (no access / read-only) ([#237](https://github.com/demeesterroel/CarSharing/issues/237)) ([2d6d7b3](https://github.com/demeesterroel/CarSharing/commit/2d6d7b38222b1775ce640b71d62beaaff8e9bf1d))

## [1.13.0](https://github.com/demeesterroel/CarSharing/compare/v1.12.5...v1.13.0) (2026-05-25)

### ✨ New features

- **calendar:** subscribe button + Google Calendar setup docs ([#180](https://github.com/demeesterroel/CarSharing/issues/180)) ([#236](https://github.com/demeesterroel/CarSharing/issues/236)) ([36f733e](https://github.com/demeesterroel/CarSharing/commit/36f733e3d7e943bbc2cf6625cfc54443ec6e6447))
- **trips/fuel:** lazy-render GroupedList — show 3 months, auto-load on scroll ([#235](https://github.com/demeesterroel/CarSharing/issues/235)) ([5547fd3](https://github.com/demeesterroel/CarSharing/commit/5547fd30075dc73558fc5195555849d68a49bf9e))

### 🐛 Bug fixes

- **calendar:** show real Google error code instead of [object Object] ([87d24b5](https://github.com/demeesterroel/CarSharing/commit/87d24b5bdabf0d24626608272ab1aaf8601462c5))

## [1.12.5](https://github.com/demeesterroel/CarSharing/compare/v1.12.4...v1.12.5) (2026-05-25)

### 🐛 Bug fixes

- **trips:** sort same-day trips by start_odometer DESC for correct chronological order ([#233](https://github.com/demeesterroel/CarSharing/issues/233)) ([62438be](https://github.com/demeesterroel/CarSharing/commit/62438be)), closes [#230](https://github.com/demeesterroel/CarSharing/issues/230)

## [1.12.4](https://github.com/demeesterroel/CarSharing/compare/v1.12.3...v1.12.4) (2026-05-25)

### 🐛 Bug fixes

- **trips:** sort by date DESC so overview shows most recent trips across all cars ([#231](https://github.com/demeesterroel/CarSharing/issues/231)) ([3b5dd07](https://github.com/demeesterroel/CarSharing/commit/3b5dd07)), closes [#230](https://github.com/demeesterroel/CarSharing/issues/230)

## [1.12.3](https://github.com/demeesterroel/CarSharing/compare/v1.12.2...v1.12.3) (2026-05-25)

### 🐛 Bug fixes

- **fuel:** accept comma as decimal separator on iOS ([#225](https://github.com/demeesterroel/CarSharing/issues/225)) ([acc0d43](https://github.com/demeesterroel/CarSharing/commit/acc0d4361244f972cb39262fcad6d2b012574f72)), closes [#223](https://github.com/demeesterroel/CarSharing/issues/223)
- **modal:** close edit form opened via direct URL without navigating away ([#229](https://github.com/demeesterroel/CarSharing/issues/229)) ([93ec99b](https://github.com/demeesterroel/CarSharing/commit/93ec99bbb2990114e3e4eb961662685140c2dbc9))

## [1.12.2](https://github.com/demeesterroel/CarSharing/compare/v1.12.1...v1.12.2) (2026-05-25)

### 🐛 Bug fixes

- **theme:** make mono the default theme for all users ([#221](https://github.com/demeesterroel/CarSharing/issues/221)) ([f384935](https://github.com/demeesterroel/CarSharing/commit/f3849351288a4a9539582144804605d1cbf5c00f)), closes [#183](https://github.com/demeesterroel/CarSharing/issues/183)

## [1.12.1](https://github.com/demeesterroel/CarSharing/compare/v1.12.0...v1.12.1) (2026-05-25)

### 🐛 Bug fixes

- **trips:** sort by odometer DESC per car, not by date ([#219](https://github.com/demeesterroel/CarSharing/issues/219)) ([071c163](https://github.com/demeesterroel/CarSharing/commit/071c1637ca784b21d2253b7cf9c43d08d0df3d5d)), closes [#218](https://github.com/demeesterroel/CarSharing/issues/218)

## [1.12.0](https://github.com/demeesterroel/CarSharing/compare/v1.11.0...v1.12.0) (2026-05-24)

### ✨ New features

- **dev:** make allowedDevOrigins env-driven + harden cookie invariant ([#213](https://github.com/demeesterroel/CarSharing/issues/213)) ([#214](https://github.com/demeesterroel/CarSharing/issues/214)) ([20fb379](https://github.com/demeesterroel/CarSharing/commit/20fb379cc4e4801b46bc866b8fb029b1fa85bcd5))

### 🐛 Bug fixes

- **payments:** color negative payments red (closes [#212](https://github.com/demeesterroel/CarSharing/issues/212)) ([#216](https://github.com/demeesterroel/CarSharing/issues/216)) ([74ddb05](https://github.com/demeesterroel/CarSharing/commit/74ddb05526a3a77ec95cb0b2c7c0aa65ccb804ae))

## [1.11.0](https://github.com/demeesterroel/CarSharing/compare/v1.10.3...v1.11.0) (2026-05-18)

### ✨ New features

- **ui:** mono theme — full UI polish ([#210](https://github.com/demeesterroel/CarSharing/issues/210)) ([6276933](https://github.com/demeesterroel/CarSharing/commit/627693391876de0621d5b9dfcad3164426e1ef09))

## [1.10.3](https://github.com/demeesterroel/CarSharing/compare/v1.10.2...v1.10.3) (2026-05-18)

### 🐛 Bug fixes

- **location:** auto-capture GPS on form open; reverse-geocode pasted coords ([#209](https://github.com/demeesterroel/CarSharing/issues/209)) ([3e0a71e](https://github.com/demeesterroel/CarSharing/commit/3e0a71edbf580a4f8fb565414221f62fd4cbb89e)), closes [#206](https://github.com/demeesterroel/CarSharing/issues/206)

## [1.10.2](https://github.com/demeesterroel/CarSharing/compare/v1.10.1...v1.10.2) (2026-05-18)

### 🐛 Bug fixes

- **nav:** keep bottom nav fixed on iOS Safari ([#190](https://github.com/demeesterroel/CarSharing/issues/190)) ([d63c4bc](https://github.com/demeesterroel/CarSharing/commit/d63c4bc))

## [1.10.1](https://github.com/demeesterroel/CarSharing/compare/v1.10.0...v1.10.1) (2026-05-18)

### 🐛 Bug fixes

- **admin:** pencil on member name visible on row hover ([#175](https://github.com/demeesterroel/CarSharing/issues/175)) ([#202](https://github.com/demeesterroel/CarSharing/issues/202)) ([f6c76ae](https://github.com/demeesterroel/CarSharing/commit/f6c76ae0f53fff291b8c973c4b6c59d0b9f5f46b))
- **pwa:** switch API cache from StaleWhileRevalidate to NetworkFirst ([#205](https://github.com/demeesterroel/CarSharing/issues/205)) ([c742117](https://github.com/demeesterroel/CarSharing/commit/c742117a9ef6e5b9e5fd2ba52cd7330d33860e31))

## [1.10.0](https://github.com/demeesterroel/CarSharing/compare/v1.9.0...v1.10.0) (2026-05-12)

### ✨ New features

- **admin:** show gap subtotals per year and in section header ([#196](https://github.com/demeesterroel/CarSharing/issues/196)) ([a8cdbc6](https://github.com/demeesterroel/CarSharing/commit/a8cdbc6bd936583e805851d211c5bb98a6efb1d1)), closes [#194](https://github.com/demeesterroel/CarSharing/issues/194)

### 🐛 Bug fixes

- **admin:** sort odometer gaps descending (most recent first) ([#198](https://github.com/demeesterroel/CarSharing/issues/198)) ([ee2792f](https://github.com/demeesterroel/CarSharing/commit/ee2792fb635deb43b53960e8845792f3e15a3531)), closes [#192](https://github.com/demeesterroel/CarSharing/issues/192)
- **api:** POST routes return full record to fix replaceCreate crash ([#197](https://github.com/demeesterroel/CarSharing/issues/197)) ([9d32ef5](https://github.com/demeesterroel/CarSharing/commit/9d32ef5a291f6cc7dac7488c7f0f7222f9666e35)), closes [#185](https://github.com/demeesterroel/CarSharing/issues/185)
- **calendar:** correct weekday label index — getUTCDay is Sun=0, dayNames is Mon=0 ([#195](https://github.com/demeesterroel/CarSharing/issues/195)) ([2080fd9](https://github.com/demeesterroel/CarSharing/commit/2080fd91c1942383f2e707b5f7eb76ecc6b32efb)), closes [#189](https://github.com/demeesterroel/CarSharing/issues/189)

### 📖 Documentation

- **owner-guide:** reduce first inbox screenshot to 50% width ([5d151cc](https://github.com/demeesterroel/CarSharing/commit/5d151cc39688c0c5bb02067b241dcd1dc9cc5bbe))

## [1.9.0](https://github.com/demeesterroel/CarSharing/compare/v1.8.0...v1.9.0) (2026-05-12)

### ✨ New features

- ACL — enforce creator/car-owner/admin permissions on edit & delete ([#174](https://github.com/demeesterroel/CarSharing/issues/174)) ([0d5cf57](https://github.com/demeesterroel/CarSharing/commit/0d5cf57e4f360cca330e1f283fb5030c7aaca5d9))
- add first_name/last_name to people, retire cars.owner_name ([#130](https://github.com/demeesterroel/CarSharing/issues/130)) ([#139](https://github.com/demeesterroel/CarSharing/issues/139)) ([4485251](https://github.com/demeesterroel/CarSharing/commit/448525144fc1fa63b8fe0ccb17fa269be336f287))
- **admin:** add skeleton & shimmer loading states for /admin page ([#170](https://github.com/demeesterroel/CarSharing/issues/170)) ([bd43d46](https://github.com/demeesterroel/CarSharing/commit/bd43d462695509e1acb047bf090e852e4a94b7ec))
- **calendar:** add FAB to reservations page ([#143](https://github.com/demeesterroel/CarSharing/issues/143)) ([#147](https://github.com/demeesterroel/CarSharing/issues/147)) ([02bdc51](https://github.com/demeesterroel/CarSharing/commit/02bdc51a3781ff3594d0595b001fb91623222340))
- **dashboard:** add balance card skeleton during loading ([#132](https://github.com/demeesterroel/CarSharing/issues/132)) ([#138](https://github.com/demeesterroel/CarSharing/issues/138)) ([cae7d1a](https://github.com/demeesterroel/CarSharing/commit/cae7d1a601180d576cce0f9e6415705976ff9c3a))
- **fuel:** rearrange FuelCard layout ([#146](https://github.com/demeesterroel/CarSharing/issues/146)) ([#148](https://github.com/demeesterroel/CarSharing/issues/148)) ([9cb1f4f](https://github.com/demeesterroel/CarSharing/commit/9cb1f4f536e9e52a1344131186cc0f4fbb5166aa))
- **settlement+dashboard:** settled-outside asterisk indicators, car ordering, Own Car label ([#168](https://github.com/demeesterroel/CarSharing/issues/168)) ([5234bfa](https://github.com/demeesterroel/CarSharing/commit/5234bfac7b9abd6f756d9ff74d3deee8cbc89a52))
- user guide overhaul, permission enforcement, calendar & dashboard fixes ([#169](https://github.com/demeesterroel/CarSharing/issues/169)) ([112ca05](https://github.com/demeesterroel/CarSharing/commit/112ca0558ae26f8f00e1f2a718a90f58978752d8))

### 🐛 Bug fixes

- **a11y:** WCAG AA compliance audit — all routes, all roles ([#166](https://github.com/demeesterroel/CarSharing/issues/166)) ([c05af3a](https://github.com/demeesterroel/CarSharing/commit/c05af3a25bf9ad8b8558db10379029df848f4745))
- **auth:** restore first_name/last_name schema in login route ([e652c0d](https://github.com/demeesterroel/CarSharing/commit/e652c0dc655eb099ac075f921f4cc18e1f849ed9))
- **auth:** use owner_person_id FK for isOwner check ([#131](https://github.com/demeesterroel/CarSharing/issues/131)) ([#145](https://github.com/demeesterroel/CarSharing/issues/145)) ([575d790](https://github.com/demeesterroel/CarSharing/commit/575d7900c3a8324d9370d1cb5f7a0db5a7020c0f))
- **auth:** use owner_person_id FK for isOwner check instead of name string ([#131](https://github.com/demeesterroel/CarSharing/issues/131)) ([#137](https://github.com/demeesterroel/CarSharing/issues/137)) ([4823aae](https://github.com/demeesterroel/CarSharing/commit/4823aae779beb546ece4308b88dc41ea5a996d6f))
- **dashboard:** exclude settled_outside=1 fuel and expense from top-level aggregates ([#165](https://github.com/demeesterroel/CarSharing/issues/165)) ([ae4e594](https://github.com/demeesterroel/CarSharing/commit/ae4e5945e1d04dbf22b1f43a98a5e862ae68838b)), closes [#149](https://github.com/demeesterroel/CarSharing/issues/149)
- **seed-demo:** Alice pending, Bob+Carol confirmed reservations ([836d120](https://github.com/demeesterroel/CarSharing/commit/836d120862aa75234a68061d946cb94252d2bf2a))
- **vehicles:** hoist inputStyle/labelStyle to module scope ([#156](https://github.com/demeesterroel/CarSharing/issues/156)) ([ecce5e5](https://github.com/demeesterroel/CarSharing/commit/ecce5e5b62fd49f28b217045a4072ddc4a23bf2d))

### 📖 Documentation

- **#153:** add user & owner guides with 35 demo screenshots ([#157](https://github.com/demeesterroel/CarSharing/issues/157)) ([8893a3e](https://github.com/demeesterroel/CarSharing/commit/8893a3eb627c29bec250bc2776bc69e05112c214))
- fix screenshots + add admin guide with full coverage ([#161](https://github.com/demeesterroel/CarSharing/issues/161)) ([d0f0b73](https://github.com/demeesterroel/CarSharing/commit/d0f0b73993ec8a516b5ce20425e946f3d712e784))
- **owner-guide:** add settlement card detail + expand-all/download screenshots ([#119](https://github.com/demeesterroel/CarSharing/issues/119)) ([#163](https://github.com/demeesterroel/CarSharing/issues/163)) ([66e8404](https://github.com/demeesterroel/CarSharing/commit/66e8404cd86e032ada2db14541f81b43538a1fea))
- **screenshots:** fix shots 105, 109-112 ([#160](https://github.com/demeesterroel/CarSharing/issues/160)) ([56e77af](https://github.com/demeesterroel/CarSharing/commit/56e77af5ab1a71bc69c42215b8d11ae36a1f53bf))

## [1.8.0](https://github.com/demeesterroel/CarSharing/compare/v1.7.0...v1.8.0) (2026-05-09)

### ✨ New features

- **calendar:** two-way Google Calendar sync with RSVP-based confirmation ([#115](https://github.com/demeesterroel/CarSharing/issues/115)) ([#135](https://github.com/demeesterroel/CarSharing/issues/135)) ([867f113](https://github.com/demeesterroel/CarSharing/commit/867f113ed6000b5f25f4344fe401f638f0c4e5bf))

### 🐛 Bug fixes

- add calendar sync fields to optimistic reservation object ([#115](https://github.com/demeesterroel/CarSharing/issues/115)) ([9f9f169](https://github.com/demeesterroel/CarSharing/commit/9f9f169c144133e70a3083a8e68ab3220c9b577d))
- add email field to personSchema and insertPerson call ([#115](https://github.com/demeesterroel/CarSharing/issues/115)) ([d572967](https://github.com/demeesterroel/CarSharing/commit/d57296707cbe5c519033142021f1f9762393457d))
- **ui:** FAB alignment, calendar width, admin inbox, form validation, password toggle ([#133](https://github.com/demeesterroel/CarSharing/issues/133)) ([#134](https://github.com/demeesterroel/CarSharing/issues/134)) ([60e2b94](https://github.com/demeesterroel/CarSharing/commit/60e2b946de1f1704e9ae62d127af29da53c886b5))

## [1.7.0](https://github.com/demeesterroel/CarSharing/compare/v1.6.0...v1.7.0) (2026-05-09)

### ✨ New features

- **admin:** payments CRUD page at admin/payments ([#120](https://github.com/demeesterroel/CarSharing/issues/120)) ([#129](https://github.com/demeesterroel/CarSharing/issues/129)) ([7a69625](https://github.com/demeesterroel/CarSharing/commit/7a6962524e4e3892be051c2d47f9cfda47244061))
- **db:** add updated_at to payments, cars, people, settlements, settings ([#108](https://github.com/demeesterroel/CarSharing/issues/108)) ([#126](https://github.com/demeesterroel/CarSharing/issues/126)) ([64b1688](https://github.com/demeesterroel/CarSharing/commit/64b1688e25d8928ff6acc067c249f20ce7fb0f84))
- **profile:** user self-service name + bank account edit ([#117](https://github.com/demeesterroel/CarSharing/issues/117)) ([#128](https://github.com/demeesterroel/CarSharing/issues/128)) ([704f2bf](https://github.com/demeesterroel/CarSharing/commit/704f2bfdca2dca12968b4971218c4a9a8bdbae0e))

### 🐛 Bug fixes

- **settlement:** message now groups by car then type, matching card structure ([#125](https://github.com/demeesterroel/CarSharing/issues/125)) ([f607777](https://github.com/demeesterroel/CarSharing/commit/f607777e804352dfe997107856f0229affb974bc))

## [1.6.0](https://github.com/demeesterroel/CarSharing/compare/v1.5.0...v1.6.0) (2026-05-08)

### ✨ New features

- **dashboard:** owner card with per-car breakdown ([#121](https://github.com/demeesterroel/CarSharing/issues/121)) ([b185a79](https://github.com/demeesterroel/CarSharing/commit/b185a79fa2044413f118ae8946459e1cf317a6cd))
- **settlement:** unified MemberCard — replace NonOwnerMemberCard + OwnerMemberCard ([#118](https://github.com/demeesterroel/CarSharing/issues/118)) ([e220076](https://github.com/demeesterroel/CarSharing/commit/e220076f0dbd45415868efd49c3a1c6c34a4e93f))

### 🐛 Bug fixes

- **settlement:** non-owner credit card no longer collapses to slim ([#109](https://github.com/demeesterroel/CarSharing/issues/109)) ([7861650](https://github.com/demeesterroel/CarSharing/commit/7861650c6b2f97dac47153d1a91b94e13d797e8a))
- **settlement:** owner cards with payout transfer no longer collapse to slim ([#111](https://github.com/demeesterroel/CarSharing/issues/111)) ([cd2b899](https://github.com/demeesterroel/CarSharing/commit/cd2b899aae8f0ef50277872db90ed76444ee84b1))
- **settlement:** track negative payments for co-op→member credit transfers ([#113](https://github.com/demeesterroel/CarSharing/issues/113)) ([6b24a4c](https://github.com/demeesterroel/CarSharing/commit/6b24a4c857966c0cf135628879ef0d2bc5f89d29))

### 📖 Documentation

- add settlement algorithm mathematical specification ([23d2a38](https://github.com/demeesterroel/CarSharing/commit/23d2a38c3ea12e602bd2e554260f3d9772030f27))
- rewrite settlement-math.md with LaTeX math delimiters ([79a97f5](https://github.com/demeesterroel/CarSharing/commit/79a97f513c00e24d6eb703bd7055caebf852ae89))
- update settlement-math.md — step 2 uses Net(o) not S2(o) ([126bf52](https://github.com/demeesterroel/CarSharing/commit/126bf5265d2fb0cb7b7ea652e29551004254e58b))

## [1.5.0](https://github.com/demeesterroel/CarSharing/compare/v1.4.0...v1.5.0) (2026-05-05)

### ✨ New features

- **owner:** rename /admin/payout → /owner, redesign as car owner economics dashboard ([#95](https://github.com/demeesterroel/CarSharing/issues/95)) ([cd925d9](https://github.com/demeesterroel/CarSharing/commit/cd925d9b5d061bd8bc10c238531c73a979bf5f2d))
- **settlement:** integrate payments table — show settlement status and outstanding balances ([#94](https://github.com/demeesterroel/CarSharing/issues/94)) ([fb37daa](https://github.com/demeesterroel/CarSharing/commit/fb37daa0ed43a5a3bb0abfa721f45d7708379e4f))
- **settlement:** payment status, coop-POV amounts, 2-line balance bar ([#105](https://github.com/demeesterroel/CarSharing/issues/105)) ([5977906](https://github.com/demeesterroel/CarSharing/commit/59779061e1716547ca49f333ea631702069a0d27))

### 🐛 Bug fixes

- **settlement:** show step 1 & 2 section totals from coop perspective ([#104](https://github.com/demeesterroel/CarSharing/issues/104)) ([802c7fd](https://github.com/demeesterroel/CarSharing/commit/802c7fd04f64e19d1d5d31bf25a06b2c5f32d2b2))
- **settlement:** wrap page in Suspense to fix useSearchParams build error ([#106](https://github.com/demeesterroel/CarSharing/issues/106)) ([ec8a82b](https://github.com/demeesterroel/CarSharing/commit/ec8a82b9db530e6b09a226886fbfc4d1e5e692e6))

## [1.4.0](https://github.com/demeesterroel/CarSharing/compare/v1.3.1...v1.4.0) (2026-05-01)

### ✨ New features

- add 10-part implementation plan ([d9b9e5c](https://github.com/demeesterroel/CarSharing/commit/d9b9e5ccfa3289ef5a7a02ae39289b7cb769a744))
- add PersonInput and CarInput type aliases ([1670e02](https://github.com/demeesterroel/CarSharing/commit/1670e025e06cd55bd2603d890618cc8c6c32a8db))
- admin cloak-as-member ([#6](https://github.com/demeesterroel/CarSharing/issues/6)) ([#46](https://github.com/demeesterroel/CarSharing/issues/46)) ([9bb5dba](https://github.com/demeesterroel/CarSharing/commit/9bb5dba275e4bd8472411784f05494462aacb786))
- **admin-restructure:** merge Wagens + Break-even into single tab ([3daa89d](https://github.com/demeesterroel/CarSharing/commit/3daa89dbdcf3ae03a86cbabef669406112f2e6a8))
- **admin-restructure:** merge Wagens + Break-even into single tab ([3daa89d](https://github.com/demeesterroel/CarSharing/commit/3daa89dbdcf3ae03a86cbabef669406112f2e6a8))
- **admin-restructure:** merge Wagens + Break-even into single tab ([dc45d8c](https://github.com/demeesterroel/CarSharing/commit/dc45d8c8ab95135ba1fde681d5fba3819c8e7627))
- **admin/cars:** accordion car rows, no pencil ([#16](https://github.com/demeesterroel/CarSharing/issues/16)) ([#47](https://github.com/demeesterroel/CarSharing/issues/47)) ([4f66f54](https://github.com/demeesterroel/CarSharing/commit/4f66f54dabbbe76fb5e1362334556a6bc54f33bd))
- **admin/members:** accordion rows + CarBadge + consistent buttons ([#48](https://github.com/demeesterroel/CarSharing/issues/48)) ([#49](https://github.com/demeesterroel/CarSharing/issues/49)) ([38b7aed](https://github.com/demeesterroel/CarSharing/commit/38b7aed92a7f1e3942fbd623118f3476446a8e5a))
- **api:** add /api/health unauthenticated heartbeat endpoint ([16f6e88](https://github.com/demeesterroel/CarSharing/commit/16f6e889fa5b7a6cc50a6cd533b51cad7103692a))
- app shell with providers and layout ([5394170](https://github.com/demeesterroel/CarSharing/commit/53941701643d03472c486f7ec55e1c7395fe51a0))
- **auth:** hash-password script for generating AUTH_PASSWORD_HASH ([03da578](https://github.com/demeesterroel/CarSharing/commit/03da5786f28e13e2c512a15393d37b365daa2c39))
- **auth:** install iron-session + bcryptjs, add i18n keys, document env vars ([14c3362](https://github.com/demeesterroel/CarSharing/commit/14c3362dc0942cf6d470657d2325edc520c006ca))
- **auth:** login API route with timing-safe credential check ([429bda0](https://github.com/demeesterroel/CarSharing/commit/429bda0fdc8ce4eb4c2aff80b8af8366fb5f5405))
- **auth:** login page with inline error and redirect on success ([2840419](https://github.com/demeesterroel/CarSharing/commit/2840419aa4d5e6fb140711584953201e57156a10))
- **auth:** logout API route ([2504fca](https://github.com/demeesterroel/CarSharing/commit/2504fcab2dbe0b6e927d4926d855a09a955a9d57))
- **auth:** logout button in nav drawer ([cb5609d](https://github.com/demeesterroel/CarSharing/commit/cb5609daa5e1d1e9ee3bcd2f12fe5ab6915280ff))
- **auth:** middleware redirects unauthenticated requests to /login ([fab4570](https://github.com/demeesterroel/CarSharing/commit/fab457063643b32fa0aa3c3f9b5dc939347ac8c8))
- **auth:** per-person credentials, roles, and invite flow ([f377d34](https://github.com/demeesterroel/CarSharing/commit/f377d34853d778643160f6fef89afa41761cb120))
- **auth:** per-person credentials, roles, and invite flow ([f377d34](https://github.com/demeesterroel/CarSharing/commit/f377d34853d778643160f6fef89afa41761cb120))
- **auth:** per-person credentials, roles, and invite flow ([63077fb](https://github.com/demeesterroel/CarSharing/commit/63077fba8f39a4ce5ca85f0abc30af85599c5727))
- **auth:** session options module and timing-safe credential helper with tests ([599bc27](https://github.com/demeesterroel/CarSharing/commit/599bc27b4410e50be6bd31cf0e81a2c3a94a09e7))
- calendar page with FullCalendar and inclusive end-date rendering ([0d34e45](https://github.com/demeesterroel/CarSharing/commit/0d34e45a078d24db62a0fda6c152d09e5dbb3903))
- **calendar:** self-contained PickCalendar with nav, stable layout, and role-aware submit ([dcbfaf4](https://github.com/demeesterroel/CarSharing/commit/dcbfaf40f608a97fe6db358deae1bf25d8f2af41))
- car last-state query, API route, and hook ([6e481ec](https://github.com/demeesterroel/CarSharing/commit/6e481ecd27c4a6265fc7284285ae061f1b652274))
- car toggle button group component ([3865079](https://github.com/demeesterroel/CarSharing/commit/3865079a1079aa828ba3186c6ce4dd9471511b79))
- cars API routes with zod validation ([fdf17ff](https://github.com/demeesterroel/CarSharing/commit/fdf17ffdf6faeeef592d643e94173195e0e5de92))
- cars list and add/edit form ([3bf11eb](https://github.com/demeesterroel/CarSharing/commit/3bf11eb4cebe0f7c310abf3b84170ac4acd357b4))
- createResourceHooks factory for CRUD hooks ([146286b](https://github.com/demeesterroel/CarSharing/commit/146286b0b9094ab2b8ea226bc2dd4e425974104b))
- dashboard API route ([65a3f8d](https://github.com/demeesterroel/CarSharing/commit/65a3f8dd394286422cf57ff4cdd3f90bccf6e82e))
- dashboard page with per-person balance and year navigation ([af4156c](https://github.com/demeesterroel/CarSharing/commit/af4156c7ddd56b5185c8edb63999e28045eca3cd))
- dashboard query aggregates in 4 GROUP BY passes with tests ([80e3bdc](https://github.com/demeesterroel/CarSharing/commit/80e3bdca9c0cab61baad0544846879d63ae46790))
- **dashboard:** add expense_count to DashboardRow ([c1188ba](https://github.com/demeesterroel/CarSharing/commit/c1188ba8dff80debbcf1c7e6f6c8550d6e66b884))
- **dashboard:** add hover highlight on clickable receipt rows ([4921812](https://github.com/demeesterroel/CarSharing/commit/4921812eece7c67372be0922531fc8c85a23dcea))
- **dashboard:** receipt-style activity summary with clickable lines ([eabfeb5](https://github.com/demeesterroel/CarSharing/commit/eabfeb5753a86d8f43b6463f7728329349da2aea))
- **dashboard:** year navigation with dynamic earliest-year bound ([e3a3eb4](https://github.com/demeesterroel/CarSharing/commit/e3a3eb458c71a97b9c4cc3f7e1e64a120baf61fe))
- **db:** replace ad-hoc schema with versioned SQL migrations ([5c99670](https://github.com/demeesterroel/CarSharing/commit/5c99670207261e8cfcd39687a10ce5492aeb7ed8))
- deep linking — URL-synced filters, tabs, and modals ([e90e03e](https://github.com/demeesterroel/CarSharing/commit/e90e03e6b7a480de1de0178d1ae18dbbd8032bdd))
- **deps:** upgrade Next.js 15 → 16.2.4 with webpack mode for PWA ([#81](https://github.com/demeesterroel/CarSharing/issues/81)) ([4ffeaad](https://github.com/demeesterroel/CarSharing/commit/4ffeaad2462b334c740defaab3a02220ede62688))
- **docs:** add /docs page with Swagger UI rendered from local npm package ([17fa6a8](https://github.com/demeesterroel/CarSharing/commit/17fa6a8402eeaec801ec1ebf16c245d43299a613))
- domain types with english field names ([d917ccf](https://github.com/demeesterroel/CarSharing/commit/d917ccfabd0c527acc9ae186cf7fc35b331f78c8))
- **e2e:** add CRUD and reservation approval E2E tests ([#60](https://github.com/demeesterroel/CarSharing/issues/60)) ([#79](https://github.com/demeesterroel/CarSharing/issues/79)) ([43a77be](https://github.com/demeesterroel/CarSharing/commit/43a77beb3cba9d52cdabbebfd421cc72925eac7b))
- english naming throughout, seed script from exported data, naming reference ([a6f7aa0](https://github.com/demeesterroel/CarSharing/commit/a6f7aa03cb7b8e0bbc30b19c2f98b4eb12f703d0))
- expense query helpers ([83e374b](https://github.com/demeesterroel/CarSharing/commit/83e374bf678f90426b49ccc5d9d90373bca71494))
- expenses API routes with zod validation ([4fb30b8](https://github.com/demeesterroel/CarSharing/commit/4fb30b8bfe1a5b56420c1532ddd8f3020689dc6c))
- expenses page with grouped list ([7163cc5](https://github.com/demeesterroel/CarSharing/commit/7163cc547230f7edaa57e36ce6e839e5accf9c70))
- **fixed-costs:** replace 4-field schema with line-item array ([cb6d08f](https://github.com/demeesterroel/CarSharing/commit/cb6d08fd5898956e03a79414d17f706027e7c3a3))
- **fixed-costs:** replace 4-field schema with line-item array ([cb6d08f](https://github.com/demeesterroel/CarSharing/commit/cb6d08fd5898956e03a79414d17f706027e7c3a3))
- **fixed-costs:** replace 4-field schema with line-item array ([2bc4ca2](https://github.com/demeesterroel/CarSharing/commit/2bc4ca24867145871310a444b3f788f829884ff7))
- fuel fill-up API routes with zod validation ([019a285](https://github.com/demeesterroel/CarSharing/commit/019a285125077a60ab0fe3950923aed446600f53))
- fuel fill-up query helpers ([abefa9a](https://github.com/demeesterroel/CarSharing/commit/abefa9a4222fded8b79790e10fe55a4551ec1c4d))
- fuel page with receipt upload and auto price-per-liter ([2880d84](https://github.com/demeesterroel/CarSharing/commit/2880d8485c79983deb41d7d1047db72b4382ddc5))
- grouped list component with month headers and totals ([15b63b5](https://github.com/demeesterroel/CarSharing/commit/15b63b5a3e908860fb5e584a23b9a6b68e2c4083))
- **hygiene:** click gap to assign person — creates gap-filling trip ([2e4c6d4](https://github.com/demeesterroel/CarSharing/commit/2e4c6d420448e4f970a320094f8329f835e18865))
- i18n, paper theme, fleet economics, auth, reservations, admin ([991c446](https://github.com/demeesterroel/CarSharing/commit/991c446b396ad8d105bd375ee3175a04796a5fda))
- **i18n:** dutch message dictionary ([c046829](https://github.com/demeesterroel/CarSharing/commit/c046829692d780c966b94fa1802317fa14165047))
- **i18n:** replace all hardcoded inline strings with t() calls; fix Scalar docs route ([61e842d](https://github.com/demeesterroel/CarSharing/commit/61e842debdf651751a0e33e7de435ff0399fdd7b))
- **i18n:** t() helper with typed keys and {param} substitution ([bbf9e58](https://github.com/demeesterroel/CarSharing/commit/bbf9e58ae080bfad442339e4d8c2547655540fcb))
- individual resource hooks using createResourceHooks factory ([a1c8111](https://github.com/demeesterroel/CarSharing/commit/a1c81118c726ad58a674219bcea3fe7408bd5761))
- json/readBody/readId api helpers with tests ([2c08700](https://github.com/demeesterroel/CarSharing/commit/2c087001773b919e60da82c8bc42dab978001d05))
- **mine-filter:** All/Mine filter on trips, fuel, expenses ([b7607f5](https://github.com/demeesterroel/CarSharing/commit/b7607f54c566360845d2a65db255e7f5d60c0523))
- **mine-filter:** All/Mine filter toggle on trips, fuel, expenses ([b7607f5](https://github.com/demeesterroel/CarSharing/commit/b7607f54c566360845d2a65db255e7f5d60c0523))
- **mine-filter:** All/Mine filter toggle on trips, fuel, expenses ([d167512](https://github.com/demeesterroel/CarSharing/commit/d167512da9507ee13ec3ada72ead055df3028b4d))
- multi-stage dockerfile with native module compile in builder ([de5247f](https://github.com/demeesterroel/CarSharing/commit/de5247f4aa1f7ff5e3ab20c8faa26bfe68d4962c))
- nav drawer and page header ([efb794f](https://github.com/demeesterroel/CarSharing/commit/efb794f58b9c02ce8eac6d0b9ef1ee962ff4e2aa))
- **offline:** boot-time prewarm of critical API endpoints ([e5a9982](https://github.com/demeesterroel/CarSharing/commit/e5a9982e63ac15b22b7b501b63fffeeb39226c94))
- **offline:** disable add/save actions when offline ([c9791c5](https://github.com/demeesterroel/CarSharing/commit/c9791c5a394889289eba287da84a218797e61806))
- **offline:** header badge with fresh/stale states ([4b19104](https://github.com/demeesterroel/CarSharing/commit/4b19104baa69a61b8290599bf2e19cd6938ce2e8))
- **offline:** online-state context with heartbeat and staleness ([03a5184](https://github.com/demeesterroel/CarSharing/commit/03a518402d9964d46b4a85226159dc9d20c560b0))
- **offline:** Phase 1 — read-only offline support with SW caching & status indicator ([7f26fed](https://github.com/demeesterroel/CarSharing/commit/7f26fed837cc2ca2d0f513d87bbfd30209a5316e))
- **offline:** refetch lastCarState on trip form open + offline hint ([18cbcc8](https://github.com/demeesterroel/CarSharing/commit/18cbcc8d9c7e63d6ee6eca86b79eee02a79df3dc))
- **offline:** refetch reservations on new-reservation sheet open ([b631ebb](https://github.com/demeesterroel/CarSharing/commit/b631ebb460bfd47725d4553b82367aa5193e51cb))
- **offline:** show OfflineBadge in every page header ([f7e48a9](https://github.com/demeesterroel/CarSharing/commit/f7e48a94bcd208e708170d219b67ea9805d8dacf))
- **offline:** trigger boot-time prewarm after auth resolved ([d39c0ec](https://github.com/demeesterroel/CarSharing/commit/d39c0ec08fe6a07715e183f54cd4742011297280))
- **offline:** wire OnlineStateProvider into app shell ([1e94957](https://github.com/demeesterroel/CarSharing/commit/1e94957d33f2a8588c878bcc1a2df37aefed2919))
- **owner:** filter admin inbox and data hygiene to owner's cars only ([#69](https://github.com/demeesterroel/CarSharing/issues/69)) ([#71](https://github.com/demeesterroel/CarSharing/issues/71)) ([960b39a](https://github.com/demeesterroel/CarSharing/commit/960b39a184692204c452f1fac0ab556e711e450a))
- paper theme, receipt redesign, reservation UX overhaul ([c905883](https://github.com/demeesterroel/CarSharing/commit/c9058832f30c4d08cd154dc0fc1a661c3ac4f9a0))
- payment query helpers ([6972ba9](https://github.com/demeesterroel/CarSharing/commit/6972ba9f49b2a8b59ff5e6f9657057de6aeb9f45))
- payments API routes with zod validation ([6d65e5d](https://github.com/demeesterroel/CarSharing/commit/6d65e5d735654783211577aae2be0129073316db))
- payments page ([e130d1b](https://github.com/demeesterroel/CarSharing/commit/e130d1b78cf1ee4e3025d3c3fec2af0f41c218ce))
- people and cars query helpers with tests ([d149b25](https://github.com/demeesterroel/CarSharing/commit/d149b25f2bbf6efa5e587f47ce722bf14478a45d))
- people API routes with zod validation and error wrapper ([4f8c5c5](https://github.com/demeesterroel/CarSharing/commit/4f8c5c5a4aa761b86381fa66048615827273fae9))
- people list and add/edit form ([c35eac7](https://github.com/demeesterroel/CarSharing/commit/c35eac7836d91e24cbcc4f58db1bec4d6cdd1052))
- persistent bottom tab bar for trips and fuel ([8515899](https://github.com/demeesterroel/CarSharing/commit/851589981afc7fcf54a1ec1ff92e44a5e831d159))
- person select and floating action button ([9a68060](https://github.com/demeesterroel/CarSharing/commit/9a68060c96492b75fc63e7de46193488bbb1e256))
- Phase 4 — UX improvements (error boundaries, optimistic updates, offline queue) ([#56](https://github.com/demeesterroel/CarSharing/issues/56)) ([5b5839c](https://github.com/demeesterroel/CarSharing/commit/5b5839c75fb2be65fdcda6b7da4b2dd44d458f1c))
- Phase 6 — JSDoc, OpenAPI spec, accessibility fixes, and version in header ([#59](https://github.com/demeesterroel/CarSharing/issues/59)) ([c985ecb](https://github.com/demeesterroel/CarSharing/commit/c985ecba58a88cad97ec12970f951b9bf54cc157))
- PWA manifest and icons ([20e3f48](https://github.com/demeesterroel/CarSharing/commit/20e3f48cb766f9cf5b3c886b37e6839228cd02ea))
- PWA service worker via @ducanh2912/next-pwa ([32be72f](https://github.com/demeesterroel/CarSharing/commit/32be72f13fb638aa94f5778ce6de745d1d3b4c4a))
- **pwa:** apple-touch-icon 180px, appleWebApp title AutoDelen, align theme-color ([09bf21d](https://github.com/demeesterroel/CarSharing/commit/09bf21d5ab91ef8737f777b6292654f6b063b3f0))
- **pwa:** explicit runtime caching with StaleWhileRevalidate for data APIs ([1062e4d](https://github.com/demeesterroel/CarSharing/commit/1062e4d50b67a825549a8898724e0dc0bfd4ea78))
- **pwa:** generate people+car icons in all required sizes ([607ab9f](https://github.com/demeesterroel/CarSharing/commit/607ab9fdf62c717119557b9434485f7d36db767a))
- **pwa:** update manifest — AutoDelen name, paper/ink colours, maskable icon ([6cda958](https://github.com/demeesterroel/CarSharing/commit/6cda9583dc39c2b502627895e355656c96d9f209))
- receipt-upload component ([03dd5ae](https://github.com/demeesterroel/CarSharing/commit/03dd5ae7077c4bacee029d445d2be0bcf5c3f1c5))
- reservation query helpers ([086d669](https://github.com/demeesterroel/CarSharing/commit/086d6690ff542f9c31b5bf0051e7270ef80edc34))
- reservations API routes with zod validation ([ecff9e6](https://github.com/demeesterroel/CarSharing/commit/ecff9e6f7e893dd2691894210a48bd332a20f821))
- **reservations:** replace FullCalendar with 14-day per-car timeline ([4b2bda6](https://github.com/demeesterroel/CarSharing/commit/4b2bda624a199c8c3b4727827a0bd508f75635a3))
- **reservations:** replace FullCalendar with 14-day per-car timeline ([4b2bda6](https://github.com/demeesterroel/CarSharing/commit/4b2bda624a199c8c3b4727827a0bd508f75635a3))
- **reservations:** replace FullCalendar with 14-day per-car timeline ([5e098f9](https://github.com/demeesterroel/CarSharing/commit/5e098f940a8e17f258a0eb258889e803ff85de36))
- **routing:** add useQueryParam hook for URL-synced filter state ([270e243](https://github.com/demeesterroel/CarSharing/commit/270e243ac5c17fcb158463bd15a856cc7f4a6468))
- **routing:** sync admin sub-tab to ?tab= URL param ([c5b29d0](https://github.com/demeesterroel/CarSharing/commit/c5b29d0e25c20c4f48942d9ef34a2188ecf946d8))
- **routing:** sync calendar modals to URL params ([8309b44](https://github.com/demeesterroel/CarSharing/commit/8309b44ea51a99a60c2d3d20972d58d9b5e35502))
- **routing:** sync expenses filters and modals to URL params ([8d6fb00](https://github.com/demeesterroel/CarSharing/commit/8d6fb00146075c438fbb3c09a8f85a0a605c7446))
- **routing:** sync fuel filters and modals to URL params ([660b493](https://github.com/demeesterroel/CarSharing/commit/660b493fe0959de1305acf8b232f8465587f9926))
- **routing:** sync trips filters and modals to URL params ([1104095](https://github.com/demeesterroel/CarSharing/commit/11040950c6dc176d10846337999f5d3f1c9bef8d))
- **scripts:** generate-invite — create invite link for a person by name ([df1bf4e](https://github.com/demeesterroel/CarSharing/commit/df1bf4e755d6b2faaf647bbacaa5cb0000aac190))
- seed script from exported google sheets data ([469778f](https://github.com/demeesterroel/CarSharing/commit/469778f30d47693b3838210e7f53245819226fd6))
- **settlement:** annual owner payout settlement ([#7](https://github.com/demeesterroel/CarSharing/issues/7)) ([#82](https://github.com/demeesterroel/CarSharing/issues/82)) ([88534d6](https://github.com/demeesterroel/CarSharing/commit/88534d6c9afeff71cc3c186e41042c607196bc1b))
- sqlite connection singleton and english schema ([6ebcb3d](https://github.com/demeesterroel/CarSharing/commit/6ebcb3d35f88bf990ddf4084da8cf10d262ba685))
- TanStack Query hooks for people and cars ([021c474](https://github.com/demeesterroel/CarSharing/commit/021c47430eb2746203f3a84cf8ed0e5d7abb5639))
- trip amount and payment year formulas with tests ([fafdc76](https://github.com/demeesterroel/CarSharing/commit/fafdc7689d6f1dce2e1ab918d0df627746b05496))
- trips API routes with zod validation ([74e1bbd](https://github.com/demeesterroel/CarSharing/commit/74e1bbdc76757b7c17df82136ea63f9e54eb8404))
- trips hook and GPS location picker ([ed79a37](https://github.com/demeesterroel/CarSharing/commit/ed79a375056d5bfbd28d303e7cc01030dcbb9972))
- trips list page, form with GPS and auto-calculation ([f996b44](https://github.com/demeesterroel/CarSharing/commit/f996b445c46de35ea855607168aff1d18da90f24))
- trips query helpers with amount calculation ([e70e06f](https://github.com/demeesterroel/CarSharing/commit/e70e06f48e6d2c0c6057053952bac0438ed3c3aa))
- **ui:** replace native select with custom paper-styled year dropdown ([714d35a](https://github.com/demeesterroel/CarSharing/commit/714d35ad0e277bfa9e1a55e84646762205bbcd8f))
- **ui:** replace year toggle buttons with right-aligned dropdown ([642ca9f](https://github.com/demeesterroel/CarSharing/commit/642ca9f75e98a41e6ffb90bdc70af4920af4423f))
- upload route with size/mime validation and static serving ([046a0b2](https://github.com/demeesterroel/CarSharing/commit/046a0b26b54784560901c5747794f2ec42e30399))
- useFuelFillups hooks ([e875cd6](https://github.com/demeesterroel/CarSharing/commit/e875cd692771ced342e3d43a5eda183c8c844bbf))
- **ux:** add language switcher to login screen ([#74](https://github.com/demeesterroel/CarSharing/issues/74)) ([#75](https://github.com/demeesterroel/CarSharing/issues/75)) ([fb087d0](https://github.com/demeesterroel/CarSharing/commit/fb087d02cc17bced2f90c5c8c106d3b140e4a5e4))
- **ux:** apply paper design to login screen ([#50](https://github.com/demeesterroel/CarSharing/issues/50)) ([#62](https://github.com/demeesterroel/CarSharing/issues/62)) ([5472ddb](https://github.com/demeesterroel/CarSharing/commit/5472ddb4d77c23eb07ec9d0bf00c558b200be8f6))

### 🐛 Bug fixes

- **a11y:** allow pinch-zoom by raising maximum-scale from 1 to 5 ([4a7a1a1](https://github.com/demeesterroel/CarSharing/commit/4a7a1a1514e3340f0f46d70a7f8427a32501ed6c))
- add onError toasts, payment amount positive validation ([eb590b8](https://github.com/demeesterroel/CarSharing/commit/eb590b896c8d0061038187f9ec40dc72f1b0ae16))
- **admin/cars:** replace free-text owner field with people dropdown ([a3802cb](https://github.com/demeesterroel/CarSharing/commit/a3802cb961ee51daa69613bb2263309983887ed9))
- **admin:** include CSRF token when generating invite link ([#61](https://github.com/demeesterroel/CarSharing/issues/61)) ([#65](https://github.com/demeesterroel/CarSharing/issues/65)) ([55920ab](https://github.com/demeesterroel/CarSharing/commit/55920abfd331e6b4bf0ebad827ebdd944fcdd5a0))
- **auth:** only destroy session if authenticated in logout route ([31ce832](https://github.com/demeesterroel/CarSharing/commit/31ce832a177de356ee05081d5dec1d99ae6eaef4))
- **auth:** owners can only access their allowed admin pages ([#63](https://github.com/demeesterroel/CarSharing/issues/63)) ([#68](https://github.com/demeesterroel/CarSharing/issues/68)) ([964774d](https://github.com/demeesterroel/CarSharing/commit/964774dec4390fba3ab6a930ae15401ed8f197d4))
- **auth:** remove uploads from middleware bypass — receipt images require authentication ([0a19145](https://github.com/demeesterroel/CarSharing/commit/0a19145944f8af46feaf7d233d1df709c6823481))
- **build:** add SessionData type to requireAdmin for TypeScript compatibility ([e25c704](https://github.com/demeesterroel/CarSharing/commit/e25c7045595337db975c2e972658fba3f7d2f485))
- **build:** clean up Next.js 16 build warnings ([#84](https://github.com/demeesterroel/CarSharing/issues/84)) ([eae7238](https://github.com/demeesterroel/CarSharing/commit/eae72382954c018912fe6055795b5be00c3016da))
- **build:** remove SESSION_PASSWORD placeholder from Dockerfile; add versioned Docker tags on release ([7341836](https://github.com/demeesterroel/CarSharing/commit/73418365e33df64f96f3e8dd9de82ea17d056d34))
- **build:** use --webpack flag for Next.js 16 compatibility with next-pwa ([a4b1e05](https://github.com/demeesterroel/CarSharing/commit/a4b1e054bfeb80f6b4bba038007f4805a8139eb7))
- **calendar:** allow selecting boundary days of existing reservations ([8b8f5de](https://github.com/demeesterroel/CarSharing/commit/8b8f5de4051cd16655fe7c95d9a951ce37cf7d2b))
- **ci:** use PAT for release-please so its PRs trigger the quality CI check ([5a20923](https://github.com/demeesterroel/CarSharing/commit/5a2092311a2b7d22f0fc7a58530fbad76a1d8aa1))
- complete useEffect dependency arrays in trip and fuel forms ([d016c50](https://github.com/demeesterroel/CarSharing/commit/d016c501750bd039fd3b0c55d2f651d13a120f67))
- **config:** set outputFileTracingRoot to silence Next.js 16 lockfile warning ([6790a64](https://github.com/demeesterroel/CarSharing/commit/6790a6485a458d580376a2b3255de16971b9b374))
- create uploads dir on first upload, harden path traversal guard ([706ec8c](https://github.com/demeesterroel/CarSharing/commit/706ec8ceb2bba598b64b2f836ddffbfa01eaf20a))
- **dashboard:** defer toLocaleDateString to client to prevent SSR hydration mismatch ([91eaa9d](https://github.com/demeesterroel/CarSharing/commit/91eaa9d300eb27c320281f2443b609bb03734f11))
- **dashboard:** guard paid_amount sign in receipt display ([ce0d588](https://github.com/demeesterroel/CarSharing/commit/ce0d588eb3c898201f2a2d599f39d194d9733269))
- **db:** disable FK checks during migrations and update test/seed imports ([cbcaa8b](https://github.com/demeesterroel/CarSharing/commit/cbcaa8b1367d5ce601d0f7c9e508130a7577c87f))
- **docker:** add python3/make/g++ to builder for better-sqlite3 fallback ([4defb55](https://github.com/demeesterroel/CarSharing/commit/4defb556f54855c41cf952365fc241d0d1755cac))
- **docker:** provide SESSION_PASSWORD placeholder for next build ([b2fced6](https://github.com/demeesterroel/CarSharing/commit/b2fced61d92043d7f1efc22bb3502d69a08ee1ba))
- **env:** lazy-validate env at first access, not at import time ([a06d6c4](https://github.com/demeesterroel/CarSharing/commit/a06d6c4a456b6fb7cc56ec8f8e8bf002ec42327b))
- **env:** remove process.cwd() — not available in edge runtime ([58a06b2](https://github.com/demeesterroel/CarSharing/commit/58a06b2889f8229c8a0315ecdf5e9b0e5ae4b680))
- exclude pwa service worker artifacts from docker build context ([032e977](https://github.com/demeesterroel/CarSharing/commit/032e977b704060c5925eef962f406c1c11164894))
- **lint:** exclude .worktrees from ESLint to prevent scanning generated .next build files ([6c31bc9](https://github.com/demeesterroel/CarSharing/commit/6c31bc9e08347372966212ec71598727c387a489))
- **members:** use apiFetch for savePerson and handleCloak to include CSRF token ([#77](https://github.com/demeesterroel/CarSharing/issues/77)) ([e8d9c78](https://github.com/demeesterroel/CarSharing/commit/e8d9c785643328623a0ffbcfe2f5202b56977586))
- **middleware:** add /api/docs to PUBLIC_PATHS so spec is accessible without login ([4dbebcd](https://github.com/demeesterroel/CarSharing/commit/4dbebcd01166255b8ba0151131c74faebef8e3cd))
- nav drawer accessibility and grouped list react keys ([8b504e7](https://github.com/demeesterroel/CarSharing/commit/8b504e785c23f419bcb2fe248f994b5729c565a8))
- **nav:** remove redundant exit-cloak button from bottom tab bar ([#64](https://github.com/demeesterroel/CarSharing/issues/64)) ([6959a24](https://github.com/demeesterroel/CarSharing/commit/6959a24badf39f020ac1d843cf6f5ba84f81d6c8))
- NextResponse for 201, active checkbox, empty string to null for car fields ([bccb07f](https://github.com/demeesterroel/CarSharing/commit/bccb07fa7045ba9e1c5e43a82c91257d497af8ad))
- **offline:** badge recovery + RSC cache ignores search params ([89bb3d7](https://github.com/demeesterroel/CarSharing/commit/89bb3d78b81ade4cf3da7835226a345c49366b2c))
- **offline:** block /admin navigation when offline ([4bce14c](https://github.com/demeesterroel/CarSharing/commit/4bce14cdbb73f7f015df2d902e5b7bf24cfda249))
- **offline:** correct fuel query key + merge RSC caches ([6de0024](https://github.com/demeesterroel/CarSharing/commit/6de00249496abeb70d8736b26930eed722f16c17))
- **offline:** intercept form submit at &lt;form&gt; level instead of button type ([17e5104](https://github.com/demeesterroel/CarSharing/commit/17e51048965d889dfc93f8456c56f3fe26b9c0a1))
- **owner:** apply owner car filter to inbox pending count in subnav ([#69](https://github.com/demeesterroel/CarSharing/issues/69)) ([#73](https://github.com/demeesterroel/CarSharing/issues/73)) ([7a889c9](https://github.com/demeesterroel/CarSharing/commit/7a889c931da5a418d8ead5fdff21a0f67e675868))
- **pwa:** add icon metadata so browser tab shows favicon ([2cd23dd](https://github.com/demeesterroel/CarSharing/commit/2cd23dd0e539f959c79031032eac9bd920fad1cd))
- **pwa:** add missing TypeScript SWC helpers to service worker ([91c5e84](https://github.com/demeesterroel/CarSharing/commit/91c5e84cfb73fd5abd9a07c8ae22def0916c7e92))
- **pwa:** capitalise AutoDelen consistently in page title ([13183e5](https://github.com/demeesterroel/CarSharing/commit/13183e5e79050bd4899cc1cbefcefad6610e6d15))
- **pwa:** exclude manifest.json, sw.js, and workbox assets from auth middleware ([aa344f8](https://github.com/demeesterroel/CarSharing/commit/aa344f8b778ff733dcfad251b5d981d4bf79b0be))
- **pwa:** exclude source.svg from SW precache ([36e8087](https://github.com/demeesterroel/CarSharing/commit/36e808756cc2e580ba9e58ab73e460f2e3004f38))
- readId integer guard, FuelFillupInput price_per_liter, reservations no dashboard invalidation ([7ec40e1](https://github.com/demeesterroel/CarSharing/commit/7ec40e1d939f91190814f975b2c8676a9d88f6c5))
- remove accidentally committed data symlink, move db into data/ ([f0a4633](https://github.com/demeesterroel/CarSharing/commit/f0a46331badc1d4dc33e78f518938479bf93f6ff))
- **routing:** remove incorrect !newValue guard in useQueryParam ([b1bf59f](https://github.com/demeesterroel/CarSharing/commit/b1bf59fc20126057d644842517ccf993cbce0b31))
- **routing:** wrap all URL-param pages in Suspense for Next.js 15 useSearchParams ([3104ca7](https://github.com/demeesterroel/CarSharing/commit/3104ca7cafe3fd7f07cce5ea5d6578dae8bd50d5))
- **scripts:** correct production URL to autodelen.bluette.be ([795ef92](https://github.com/demeesterroel/CarSharing/commit/795ef9298e679c0a4f31cfc6aa9810953a7a3268))
- show loading state on calendar page while reservations load ([7c50cc9](https://github.com/demeesterroel/CarSharing/commit/7c50cc9383effb55d05bfbb6034c4dbaa4f896e8))
- **ui:** align card designs and date formats across all pages ([#17](https://github.com/demeesterroel/CarSharing/issues/17)) ([#44](https://github.com/demeesterroel/CarSharing/issues/44)) ([29b8ed6](https://github.com/demeesterroel/CarSharing/commit/29b8ed6a76911aa1185e9af7ed0ccee88022f92c))
- **ui:** reverse filter toggle order to All | Mine on trips, fuel, expenses ([#41](https://github.com/demeesterroel/CarSharing/issues/41)) ([e863546](https://github.com/demeesterroel/CarSharing/commit/e863546754f8d70d3ef51722a13947228bace4a2)), closes [#14](https://github.com/demeesterroel/CarSharing/issues/14)
- validate year param in dashboard route to prevent NaN queries ([f18e524](https://github.com/demeesterroel/CarSharing/commit/f18e5245a9d5319b6c37b5ae7924d778abe499f9))

### ⚡ Performance

- **docker:** switch to node:20-slim to skip better-sqlite3 native compilation ([41a9d95](https://github.com/demeesterroel/CarSharing/commit/41a9d959ba97f2747771a453317557fc5731bfd0))

### 📖 Documentation

- i18n retrofit plans 04-09, car prefill, fuel location, auth design ([50804ae](https://github.com/demeesterroel/CarSharing/commit/50804ae5dfc18d0d5c5defde936ffc25e672ac02))
- **openapi:** expand spec to cover all API routes ([4085b74](https://github.com/demeesterroel/CarSharing/commit/4085b74c388e02f924935a1546f40c15d7f5f424))
- **plan-04:** add persistent BottomTabBar for trips and fuel ([11fae15](https://github.com/demeesterroel/CarSharing/commit/11fae15951e76cc4194e0868d7dad643ccf2df56))
- **plan-11:** auth gate Phase A implementation plan ([f4c9a93](https://github.com/demeesterroel/CarSharing/commit/f4c9a931f9538d429d05f8355bd952ed6b0267d4))
- **plans:** clarify offline scope — members write, admin/owner read-only ([cbf0c39](https://github.com/demeesterroel/CarSharing/commit/cbf0c39ca0c7dffc1a58def5357e46da2f7e5344))
- **plans:** offline Phase 1 and Phase 2 implementation plans ([0490ad2](https://github.com/demeesterroel/CarSharing/commit/0490ad2f60f500b4feb338e87b3895a1e0871acd))
- point NAMING.md UI-labels section to i18n module ([6732133](https://github.com/demeesterroel/CarSharing/commit/6732133edf253327a804722c745c76f7350f97bf))
- PWA icon & installation design spec ([#9](https://github.com/demeesterroel/CarSharing/issues/9)) ([3cc2a66](https://github.com/demeesterroel/CarSharing/commit/3cc2a66fe69cb13695c4588822be9ae4b43f67dc))
- PWA icon installation implementation plan ([#9](https://github.com/demeesterroel/CarSharing/issues/9)) ([9195877](https://github.com/demeesterroel/CarSharing/commit/9195877934d1ad985fe6a56c0dd80c2e2675fc1c))
- review plans — extract shared helpers, fix Next 15 breakage, optimize dashboard ([0e8f48b](https://github.com/demeesterroel/CarSharing/commit/0e8f48b6e056a8e742e4d8c2afb674cc0e6af6d4))

## [1.3.1](https://github.com/demeesterroel/CarSharing/compare/carsharing-v1.3.0...carsharing-v1.3.1) (2026-05-01)

### 🐛 Bug fixes

- **build:** clean up Next.js 16 build warnings ([#84](https://github.com/demeesterroel/CarSharing/issues/84)) ([eae7238](https://github.com/demeesterroel/CarSharing/commit/eae72382954c018912fe6055795b5be00c3016da))
- **build:** use --webpack flag for Next.js 16 compatibility with next-pwa ([a4b1e05](https://github.com/demeesterroel/CarSharing/commit/a4b1e054bfeb80f6b4bba038007f4805a8139eb7))
- **docker:** add python3/make/g++ to builder for better-sqlite3 fallback ([4defb55](https://github.com/demeesterroel/CarSharing/commit/4defb556f54855c41cf952365fc241d0d1755cac))

## [1.3.0](https://github.com/demeesterroel/CarSharing/compare/carsharing-v1.2.1...carsharing-v1.3.0) (2026-05-01)

### ✨ New features

- **deps:** upgrade Next.js 15 → 16.2.4 with webpack mode for PWA ([#81](https://github.com/demeesterroel/CarSharing/issues/81)) ([4ffeaad](https://github.com/demeesterroel/CarSharing/commit/4ffeaad2462b334c740defaab3a02220ede62688))
- **e2e:** add CRUD and reservation approval E2E tests ([#60](https://github.com/demeesterroel/CarSharing/issues/60)) ([#79](https://github.com/demeesterroel/CarSharing/issues/79)) ([43a77be](https://github.com/demeesterroel/CarSharing/commit/43a77beb3cba9d52cdabbebfd421cc72925eac7b))
- **settlement:** annual owner payout settlement ([#7](https://github.com/demeesterroel/CarSharing/issues/7)) ([#82](https://github.com/demeesterroel/CarSharing/issues/82)) ([88534d6](https://github.com/demeesterroel/CarSharing/commit/88534d6c9afeff71cc3c186e41042c607196bc1b))

## [1.2.1](https://github.com/demeesterroel/CarSharing/compare/carsharing-v1.2.0...carsharing-v1.2.1) (2026-04-29)

### 🐛 Bug fixes

- **members:** use apiFetch for savePerson and handleCloak to include CSRF token ([#77](https://github.com/demeesterroel/CarSharing/issues/77)) ([e8d9c78](https://github.com/demeesterroel/CarSharing/commit/e8d9c785643328623a0ffbcfe2f5202b56977586))

## [1.2.0](https://github.com/demeesterroel/CarSharing/compare/carsharing-v1.1.2...carsharing-v1.2.0) (2026-04-29)

### ✨ New features

- **owner:** filter admin inbox and data hygiene to owner's cars only ([#69](https://github.com/demeesterroel/CarSharing/issues/69)) ([#71](https://github.com/demeesterroel/CarSharing/issues/71)) ([960b39a](https://github.com/demeesterroel/CarSharing/commit/960b39a184692204c452f1fac0ab556e711e450a))
- **ux:** add language switcher to login screen ([#74](https://github.com/demeesterroel/CarSharing/issues/74)) ([#75](https://github.com/demeesterroel/CarSharing/issues/75)) ([fb087d0](https://github.com/demeesterroel/CarSharing/commit/fb087d02cc17bced2f90c5c8c106d3b140e4a5e4))

### 🐛 Bug fixes

- **owner:** apply owner car filter to inbox pending count in subnav ([#69](https://github.com/demeesterroel/CarSharing/issues/69)) ([#73](https://github.com/demeesterroel/CarSharing/issues/73)) ([7a889c9](https://github.com/demeesterroel/CarSharing/commit/7a889c931da5a418d8ead5fdff21a0f67e675868))

## [1.1.2](https://github.com/demeesterroel/CarSharing/compare/carsharing-v1.1.1...carsharing-v1.1.2) (2026-04-29)

### 🐛 Bug fixes

- **lint:** exclude .worktrees from ESLint to prevent scanning generated .next build files ([6c31bc9](https://github.com/demeesterroel/CarSharing/commit/6c31bc9e08347372966212ec71598727c387a489))

## [1.1.1](https://github.com/demeesterroel/CarSharing/compare/carsharing-v1.1.0...carsharing-v1.1.1) (2026-04-29)

### 🐛 Bug fixes

- **auth:** owners can only access their allowed admin pages ([#63](https://github.com/demeesterroel/CarSharing/issues/63)) ([#68](https://github.com/demeesterroel/CarSharing/issues/68)) ([964774d](https://github.com/demeesterroel/CarSharing/commit/964774dec4390fba3ab6a930ae15401ed8f197d4))
- **build:** add SessionData type to requireAdmin for TypeScript compatibility ([e25c704](https://github.com/demeesterroel/CarSharing/commit/e25c7045595337db975c2e972658fba3f7d2f485))
- **build:** remove SESSION_PASSWORD placeholder from Dockerfile; add versioned Docker tags on release ([7341836](https://github.com/demeesterroel/CarSharing/commit/73418365e33df64f96f3e8dd9de82ea17d056d34))

## [1.1.0](https://github.com/demeesterroel/CarSharing/compare/carsharing-v1.0.0...carsharing-v1.1.0) (2026-04-29)

### ✨ New features

- add 10-part implementation plan ([d9b9e5c](https://github.com/demeesterroel/CarSharing/commit/d9b9e5ccfa3289ef5a7a02ae39289b7cb769a744))
- add PersonInput and CarInput type aliases ([1670e02](https://github.com/demeesterroel/CarSharing/commit/1670e025e06cd55bd2603d890618cc8c6c32a8db))
- admin cloak-as-member ([#6](https://github.com/demeesterroel/CarSharing/issues/6)) ([#46](https://github.com/demeesterroel/CarSharing/issues/46)) ([9bb5dba](https://github.com/demeesterroel/CarSharing/commit/9bb5dba275e4bd8472411784f05494462aacb786))
- **admin-restructure:** merge Wagens + Break-even into single tab ([3daa89d](https://github.com/demeesterroel/CarSharing/commit/3daa89dbdcf3ae03a86cbabef669406112f2e6a8))
- **admin-restructure:** merge Wagens + Break-even into single tab ([3daa89d](https://github.com/demeesterroel/CarSharing/commit/3daa89dbdcf3ae03a86cbabef669406112f2e6a8))
- **admin-restructure:** merge Wagens + Break-even into single tab ([dc45d8c](https://github.com/demeesterroel/CarSharing/commit/dc45d8c8ab95135ba1fde681d5fba3819c8e7627))
- **admin/cars:** accordion car rows, no pencil ([#16](https://github.com/demeesterroel/CarSharing/issues/16)) ([#47](https://github.com/demeesterroel/CarSharing/issues/47)) ([4f66f54](https://github.com/demeesterroel/CarSharing/commit/4f66f54dabbbe76fb5e1362334556a6bc54f33bd))
- **admin/members:** accordion rows + CarBadge + consistent buttons ([#48](https://github.com/demeesterroel/CarSharing/issues/48)) ([#49](https://github.com/demeesterroel/CarSharing/issues/49)) ([38b7aed](https://github.com/demeesterroel/CarSharing/commit/38b7aed92a7f1e3942fbd623118f3476446a8e5a))
- **api:** add /api/health unauthenticated heartbeat endpoint ([16f6e88](https://github.com/demeesterroel/CarSharing/commit/16f6e889fa5b7a6cc50a6cd533b51cad7103692a))
- app shell with providers and layout ([5394170](https://github.com/demeesterroel/CarSharing/commit/53941701643d03472c486f7ec55e1c7395fe51a0))
- **auth:** hash-password script for generating AUTH_PASSWORD_HASH ([03da578](https://github.com/demeesterroel/CarSharing/commit/03da5786f28e13e2c512a15393d37b365daa2c39))
- **auth:** install iron-session + bcryptjs, add i18n keys, document env vars ([14c3362](https://github.com/demeesterroel/CarSharing/commit/14c3362dc0942cf6d470657d2325edc520c006ca))
- **auth:** login API route with timing-safe credential check ([429bda0](https://github.com/demeesterroel/CarSharing/commit/429bda0fdc8ce4eb4c2aff80b8af8366fb5f5405))
- **auth:** login page with inline error and redirect on success ([2840419](https://github.com/demeesterroel/CarSharing/commit/2840419aa4d5e6fb140711584953201e57156a10))
- **auth:** logout API route ([2504fca](https://github.com/demeesterroel/CarSharing/commit/2504fcab2dbe0b6e927d4926d855a09a955a9d57))
- **auth:** logout button in nav drawer ([cb5609d](https://github.com/demeesterroel/CarSharing/commit/cb5609daa5e1d1e9ee3bcd2f12fe5ab6915280ff))
- **auth:** middleware redirects unauthenticated requests to /login ([fab4570](https://github.com/demeesterroel/CarSharing/commit/fab457063643b32fa0aa3c3f9b5dc939347ac8c8))
- **auth:** per-person credentials, roles, and invite flow ([f377d34](https://github.com/demeesterroel/CarSharing/commit/f377d34853d778643160f6fef89afa41761cb120))
- **auth:** per-person credentials, roles, and invite flow ([f377d34](https://github.com/demeesterroel/CarSharing/commit/f377d34853d778643160f6fef89afa41761cb120))
- **auth:** per-person credentials, roles, and invite flow ([63077fb](https://github.com/demeesterroel/CarSharing/commit/63077fba8f39a4ce5ca85f0abc30af85599c5727))
- **auth:** session options module and timing-safe credential helper with tests ([599bc27](https://github.com/demeesterroel/CarSharing/commit/599bc27b4410e50be6bd31cf0e81a2c3a94a09e7))
- calendar page with FullCalendar and inclusive end-date rendering ([0d34e45](https://github.com/demeesterroel/CarSharing/commit/0d34e45a078d24db62a0fda6c152d09e5dbb3903))
- **calendar:** self-contained PickCalendar with nav, stable layout, and role-aware submit ([dcbfaf4](https://github.com/demeesterroel/CarSharing/commit/dcbfaf40f608a97fe6db358deae1bf25d8f2af41))
- car last-state query, API route, and hook ([6e481ec](https://github.com/demeesterroel/CarSharing/commit/6e481ecd27c4a6265fc7284285ae061f1b652274))
- car toggle button group component ([3865079](https://github.com/demeesterroel/CarSharing/commit/3865079a1079aa828ba3186c6ce4dd9471511b79))
- cars API routes with zod validation ([fdf17ff](https://github.com/demeesterroel/CarSharing/commit/fdf17ffdf6faeeef592d643e94173195e0e5de92))
- cars list and add/edit form ([3bf11eb](https://github.com/demeesterroel/CarSharing/commit/3bf11eb4cebe0f7c310abf3b84170ac4acd357b4))
- createResourceHooks factory for CRUD hooks ([146286b](https://github.com/demeesterroel/CarSharing/commit/146286b0b9094ab2b8ea226bc2dd4e425974104b))
- dashboard API route ([65a3f8d](https://github.com/demeesterroel/CarSharing/commit/65a3f8dd394286422cf57ff4cdd3f90bccf6e82e))
- dashboard page with per-person balance and year navigation ([af4156c](https://github.com/demeesterroel/CarSharing/commit/af4156c7ddd56b5185c8edb63999e28045eca3cd))
- dashboard query aggregates in 4 GROUP BY passes with tests ([80e3bdc](https://github.com/demeesterroel/CarSharing/commit/80e3bdca9c0cab61baad0544846879d63ae46790))
- **dashboard:** add expense_count to DashboardRow ([c1188ba](https://github.com/demeesterroel/CarSharing/commit/c1188ba8dff80debbcf1c7e6f6c8550d6e66b884))
- **dashboard:** add hover highlight on clickable receipt rows ([4921812](https://github.com/demeesterroel/CarSharing/commit/4921812eece7c67372be0922531fc8c85a23dcea))
- **dashboard:** receipt-style activity summary with clickable lines ([eabfeb5](https://github.com/demeesterroel/CarSharing/commit/eabfeb5753a86d8f43b6463f7728329349da2aea))
- **dashboard:** year navigation with dynamic earliest-year bound ([e3a3eb4](https://github.com/demeesterroel/CarSharing/commit/e3a3eb458c71a97b9c4cc3f7e1e64a120baf61fe))
- **db:** replace ad-hoc schema with versioned SQL migrations ([5c99670](https://github.com/demeesterroel/CarSharing/commit/5c99670207261e8cfcd39687a10ce5492aeb7ed8))
- deep linking — URL-synced filters, tabs, and modals ([e90e03e](https://github.com/demeesterroel/CarSharing/commit/e90e03e6b7a480de1de0178d1ae18dbbd8032bdd))
- **docs:** add /docs page with Swagger UI rendered from local npm package ([17fa6a8](https://github.com/demeesterroel/CarSharing/commit/17fa6a8402eeaec801ec1ebf16c245d43299a613))
- domain types with english field names ([d917ccf](https://github.com/demeesterroel/CarSharing/commit/d917ccfabd0c527acc9ae186cf7fc35b331f78c8))
- english naming throughout, seed script from exported data, naming reference ([a6f7aa0](https://github.com/demeesterroel/CarSharing/commit/a6f7aa03cb7b8e0bbc30b19c2f98b4eb12f703d0))
- expense query helpers ([83e374b](https://github.com/demeesterroel/CarSharing/commit/83e374bf678f90426b49ccc5d9d90373bca71494))
- expenses API routes with zod validation ([4fb30b8](https://github.com/demeesterroel/CarSharing/commit/4fb30b8bfe1a5b56420c1532ddd8f3020689dc6c))
- expenses page with grouped list ([7163cc5](https://github.com/demeesterroel/CarSharing/commit/7163cc547230f7edaa57e36ce6e839e5accf9c70))
- **fixed-costs:** replace 4-field schema with line-item array ([cb6d08f](https://github.com/demeesterroel/CarSharing/commit/cb6d08fd5898956e03a79414d17f706027e7c3a3))
- **fixed-costs:** replace 4-field schema with line-item array ([cb6d08f](https://github.com/demeesterroel/CarSharing/commit/cb6d08fd5898956e03a79414d17f706027e7c3a3))
- **fixed-costs:** replace 4-field schema with line-item array ([2bc4ca2](https://github.com/demeesterroel/CarSharing/commit/2bc4ca24867145871310a444b3f788f829884ff7))
- fuel fill-up API routes with zod validation ([019a285](https://github.com/demeesterroel/CarSharing/commit/019a285125077a60ab0fe3950923aed446600f53))
- fuel fill-up query helpers ([abefa9a](https://github.com/demeesterroel/CarSharing/commit/abefa9a4222fded8b79790e10fe55a4551ec1c4d))
- fuel page with receipt upload and auto price-per-liter ([2880d84](https://github.com/demeesterroel/CarSharing/commit/2880d8485c79983deb41d7d1047db72b4382ddc5))
- grouped list component with month headers and totals ([15b63b5](https://github.com/demeesterroel/CarSharing/commit/15b63b5a3e908860fb5e584a23b9a6b68e2c4083))
- **hygiene:** click gap to assign person — creates gap-filling trip ([2e4c6d4](https://github.com/demeesterroel/CarSharing/commit/2e4c6d420448e4f970a320094f8329f835e18865))
- i18n, paper theme, fleet economics, auth, reservations, admin ([991c446](https://github.com/demeesterroel/CarSharing/commit/991c446b396ad8d105bd375ee3175a04796a5fda))
- **i18n:** dutch message dictionary ([c046829](https://github.com/demeesterroel/CarSharing/commit/c046829692d780c966b94fa1802317fa14165047))
- **i18n:** replace all hardcoded inline strings with t() calls; fix Scalar docs route ([61e842d](https://github.com/demeesterroel/CarSharing/commit/61e842debdf651751a0e33e7de435ff0399fdd7b))
- **i18n:** t() helper with typed keys and {param} substitution ([bbf9e58](https://github.com/demeesterroel/CarSharing/commit/bbf9e58ae080bfad442339e4d8c2547655540fcb))
- individual resource hooks using createResourceHooks factory ([a1c8111](https://github.com/demeesterroel/CarSharing/commit/a1c81118c726ad58a674219bcea3fe7408bd5761))
- json/readBody/readId api helpers with tests ([2c08700](https://github.com/demeesterroel/CarSharing/commit/2c087001773b919e60da82c8bc42dab978001d05))
- **mine-filter:** All/Mine filter on trips, fuel, expenses ([b7607f5](https://github.com/demeesterroel/CarSharing/commit/b7607f54c566360845d2a65db255e7f5d60c0523))
- **mine-filter:** All/Mine filter toggle on trips, fuel, expenses ([b7607f5](https://github.com/demeesterroel/CarSharing/commit/b7607f54c566360845d2a65db255e7f5d60c0523))
- **mine-filter:** All/Mine filter toggle on trips, fuel, expenses ([d167512](https://github.com/demeesterroel/CarSharing/commit/d167512da9507ee13ec3ada72ead055df3028b4d))
- multi-stage dockerfile with native module compile in builder ([de5247f](https://github.com/demeesterroel/CarSharing/commit/de5247f4aa1f7ff5e3ab20c8faa26bfe68d4962c))
- nav drawer and page header ([efb794f](https://github.com/demeesterroel/CarSharing/commit/efb794f58b9c02ce8eac6d0b9ef1ee962ff4e2aa))
- **offline:** boot-time prewarm of critical API endpoints ([e5a9982](https://github.com/demeesterroel/CarSharing/commit/e5a9982e63ac15b22b7b501b63fffeeb39226c94))
- **offline:** disable add/save actions when offline ([c9791c5](https://github.com/demeesterroel/CarSharing/commit/c9791c5a394889289eba287da84a218797e61806))
- **offline:** header badge with fresh/stale states ([4b19104](https://github.com/demeesterroel/CarSharing/commit/4b19104baa69a61b8290599bf2e19cd6938ce2e8))
- **offline:** online-state context with heartbeat and staleness ([03a5184](https://github.com/demeesterroel/CarSharing/commit/03a518402d9964d46b4a85226159dc9d20c560b0))
- **offline:** Phase 1 — read-only offline support with SW caching & status indicator ([7f26fed](https://github.com/demeesterroel/CarSharing/commit/7f26fed837cc2ca2d0f513d87bbfd30209a5316e))
- **offline:** refetch lastCarState on trip form open + offline hint ([18cbcc8](https://github.com/demeesterroel/CarSharing/commit/18cbcc8d9c7e63d6ee6eca86b79eee02a79df3dc))
- **offline:** refetch reservations on new-reservation sheet open ([b631ebb](https://github.com/demeesterroel/CarSharing/commit/b631ebb460bfd47725d4553b82367aa5193e51cb))
- **offline:** show OfflineBadge in every page header ([f7e48a9](https://github.com/demeesterroel/CarSharing/commit/f7e48a94bcd208e708170d219b67ea9805d8dacf))
- **offline:** trigger boot-time prewarm after auth resolved ([d39c0ec](https://github.com/demeesterroel/CarSharing/commit/d39c0ec08fe6a07715e183f54cd4742011297280))
- **offline:** wire OnlineStateProvider into app shell ([1e94957](https://github.com/demeesterroel/CarSharing/commit/1e94957d33f2a8588c878bcc1a2df37aefed2919))
- paper theme, receipt redesign, reservation UX overhaul ([c905883](https://github.com/demeesterroel/CarSharing/commit/c9058832f30c4d08cd154dc0fc1a661c3ac4f9a0))
- payment query helpers ([6972ba9](https://github.com/demeesterroel/CarSharing/commit/6972ba9f49b2a8b59ff5e6f9657057de6aeb9f45))
- payments API routes with zod validation ([6d65e5d](https://github.com/demeesterroel/CarSharing/commit/6d65e5d735654783211577aae2be0129073316db))
- payments page ([e130d1b](https://github.com/demeesterroel/CarSharing/commit/e130d1b78cf1ee4e3025d3c3fec2af0f41c218ce))
- people and cars query helpers with tests ([d149b25](https://github.com/demeesterroel/CarSharing/commit/d149b25f2bbf6efa5e587f47ce722bf14478a45d))
- people API routes with zod validation and error wrapper ([4f8c5c5](https://github.com/demeesterroel/CarSharing/commit/4f8c5c5a4aa761b86381fa66048615827273fae9))
- people list and add/edit form ([c35eac7](https://github.com/demeesterroel/CarSharing/commit/c35eac7836d91e24cbcc4f58db1bec4d6cdd1052))
- persistent bottom tab bar for trips and fuel ([8515899](https://github.com/demeesterroel/CarSharing/commit/851589981afc7fcf54a1ec1ff92e44a5e831d159))
- person select and floating action button ([9a68060](https://github.com/demeesterroel/CarSharing/commit/9a68060c96492b75fc63e7de46193488bbb1e256))
- Phase 4 — UX improvements (error boundaries, optimistic updates, offline queue) ([#56](https://github.com/demeesterroel/CarSharing/issues/56)) ([5b5839c](https://github.com/demeesterroel/CarSharing/commit/5b5839c75fb2be65fdcda6b7da4b2dd44d458f1c))
- Phase 6 — JSDoc, OpenAPI spec, accessibility fixes, and version in header ([#59](https://github.com/demeesterroel/CarSharing/issues/59)) ([c985ecb](https://github.com/demeesterroel/CarSharing/commit/c985ecba58a88cad97ec12970f951b9bf54cc157))
- PWA manifest and icons ([20e3f48](https://github.com/demeesterroel/CarSharing/commit/20e3f48cb766f9cf5b3c886b37e6839228cd02ea))
- PWA service worker via @ducanh2912/next-pwa ([32be72f](https://github.com/demeesterroel/CarSharing/commit/32be72f13fb638aa94f5778ce6de745d1d3b4c4a))
- **pwa:** apple-touch-icon 180px, appleWebApp title AutoDelen, align theme-color ([09bf21d](https://github.com/demeesterroel/CarSharing/commit/09bf21d5ab91ef8737f777b6292654f6b063b3f0))
- **pwa:** explicit runtime caching with StaleWhileRevalidate for data APIs ([1062e4d](https://github.com/demeesterroel/CarSharing/commit/1062e4d50b67a825549a8898724e0dc0bfd4ea78))
- **pwa:** generate people+car icons in all required sizes ([607ab9f](https://github.com/demeesterroel/CarSharing/commit/607ab9fdf62c717119557b9434485f7d36db767a))
- **pwa:** update manifest — AutoDelen name, paper/ink colours, maskable icon ([6cda958](https://github.com/demeesterroel/CarSharing/commit/6cda9583dc39c2b502627895e355656c96d9f209))
- receipt-upload component ([03dd5ae](https://github.com/demeesterroel/CarSharing/commit/03dd5ae7077c4bacee029d445d2be0bcf5c3f1c5))
- reservation query helpers ([086d669](https://github.com/demeesterroel/CarSharing/commit/086d6690ff542f9c31b5bf0051e7270ef80edc34))
- reservations API routes with zod validation ([ecff9e6](https://github.com/demeesterroel/CarSharing/commit/ecff9e6f7e893dd2691894210a48bd332a20f821))
- **reservations:** replace FullCalendar with 14-day per-car timeline ([4b2bda6](https://github.com/demeesterroel/CarSharing/commit/4b2bda624a199c8c3b4727827a0bd508f75635a3))
- **reservations:** replace FullCalendar with 14-day per-car timeline ([4b2bda6](https://github.com/demeesterroel/CarSharing/commit/4b2bda624a199c8c3b4727827a0bd508f75635a3))
- **reservations:** replace FullCalendar with 14-day per-car timeline ([5e098f9](https://github.com/demeesterroel/CarSharing/commit/5e098f940a8e17f258a0eb258889e803ff85de36))
- **routing:** add useQueryParam hook for URL-synced filter state ([270e243](https://github.com/demeesterroel/CarSharing/commit/270e243ac5c17fcb158463bd15a856cc7f4a6468))
- **routing:** sync admin sub-tab to ?tab= URL param ([c5b29d0](https://github.com/demeesterroel/CarSharing/commit/c5b29d0e25c20c4f48942d9ef34a2188ecf946d8))
- **routing:** sync calendar modals to URL params ([8309b44](https://github.com/demeesterroel/CarSharing/commit/8309b44ea51a99a60c2d3d20972d58d9b5e35502))
- **routing:** sync expenses filters and modals to URL params ([8d6fb00](https://github.com/demeesterroel/CarSharing/commit/8d6fb00146075c438fbb3c09a8f85a0a605c7446))
- **routing:** sync fuel filters and modals to URL params ([660b493](https://github.com/demeesterroel/CarSharing/commit/660b493fe0959de1305acf8b232f8465587f9926))
- **routing:** sync trips filters and modals to URL params ([1104095](https://github.com/demeesterroel/CarSharing/commit/11040950c6dc176d10846337999f5d3f1c9bef8d))
- **scripts:** generate-invite — create invite link for a person by name ([df1bf4e](https://github.com/demeesterroel/CarSharing/commit/df1bf4e755d6b2faaf647bbacaa5cb0000aac190))
- seed script from exported google sheets data ([469778f](https://github.com/demeesterroel/CarSharing/commit/469778f30d47693b3838210e7f53245819226fd6))
- sqlite connection singleton and english schema ([6ebcb3d](https://github.com/demeesterroel/CarSharing/commit/6ebcb3d35f88bf990ddf4084da8cf10d262ba685))
- TanStack Query hooks for people and cars ([021c474](https://github.com/demeesterroel/CarSharing/commit/021c47430eb2746203f3a84cf8ed0e5d7abb5639))
- trip amount and payment year formulas with tests ([fafdc76](https://github.com/demeesterroel/CarSharing/commit/fafdc7689d6f1dce2e1ab918d0df627746b05496))
- trips API routes with zod validation ([74e1bbd](https://github.com/demeesterroel/CarSharing/commit/74e1bbdc76757b7c17df82136ea63f9e54eb8404))
- trips hook and GPS location picker ([ed79a37](https://github.com/demeesterroel/CarSharing/commit/ed79a375056d5bfbd28d303e7cc01030dcbb9972))
- trips list page, form with GPS and auto-calculation ([f996b44](https://github.com/demeesterroel/CarSharing/commit/f996b445c46de35ea855607168aff1d18da90f24))
- trips query helpers with amount calculation ([e70e06f](https://github.com/demeesterroel/CarSharing/commit/e70e06f48e6d2c0c6057053952bac0438ed3c3aa))
- **ui:** replace native select with custom paper-styled year dropdown ([714d35a](https://github.com/demeesterroel/CarSharing/commit/714d35ad0e277bfa9e1a55e84646762205bbcd8f))
- **ui:** replace year toggle buttons with right-aligned dropdown ([642ca9f](https://github.com/demeesterroel/CarSharing/commit/642ca9f75e98a41e6ffb90bdc70af4920af4423f))
- upload route with size/mime validation and static serving ([046a0b2](https://github.com/demeesterroel/CarSharing/commit/046a0b26b54784560901c5747794f2ec42e30399))
- useFuelFillups hooks ([e875cd6](https://github.com/demeesterroel/CarSharing/commit/e875cd692771ced342e3d43a5eda183c8c844bbf))
- **ux:** apply paper design to login screen ([#50](https://github.com/demeesterroel/CarSharing/issues/50)) ([#62](https://github.com/demeesterroel/CarSharing/issues/62)) ([5472ddb](https://github.com/demeesterroel/CarSharing/commit/5472ddb4d77c23eb07ec9d0bf00c558b200be8f6))

### 🐛 Bug fixes

- **a11y:** allow pinch-zoom by raising maximum-scale from 1 to 5 ([4a7a1a1](https://github.com/demeesterroel/CarSharing/commit/4a7a1a1514e3340f0f46d70a7f8427a32501ed6c))
- add onError toasts, payment amount positive validation ([eb590b8](https://github.com/demeesterroel/CarSharing/commit/eb590b896c8d0061038187f9ec40dc72f1b0ae16))
- **admin/cars:** replace free-text owner field with people dropdown ([a3802cb](https://github.com/demeesterroel/CarSharing/commit/a3802cb961ee51daa69613bb2263309983887ed9))
- **admin:** include CSRF token when generating invite link ([#61](https://github.com/demeesterroel/CarSharing/issues/61)) ([#65](https://github.com/demeesterroel/CarSharing/issues/65)) ([55920ab](https://github.com/demeesterroel/CarSharing/commit/55920abfd331e6b4bf0ebad827ebdd944fcdd5a0))
- **auth:** only destroy session if authenticated in logout route ([31ce832](https://github.com/demeesterroel/CarSharing/commit/31ce832a177de356ee05081d5dec1d99ae6eaef4))
- **auth:** remove uploads from middleware bypass — receipt images require authentication ([0a19145](https://github.com/demeesterroel/CarSharing/commit/0a19145944f8af46feaf7d233d1df709c6823481))
- **calendar:** allow selecting boundary days of existing reservations ([8b8f5de](https://github.com/demeesterroel/CarSharing/commit/8b8f5de4051cd16655fe7c95d9a951ce37cf7d2b))
- complete useEffect dependency arrays in trip and fuel forms ([d016c50](https://github.com/demeesterroel/CarSharing/commit/d016c501750bd039fd3b0c55d2f651d13a120f67))
- create uploads dir on first upload, harden path traversal guard ([706ec8c](https://github.com/demeesterroel/CarSharing/commit/706ec8ceb2bba598b64b2f836ddffbfa01eaf20a))
- **dashboard:** defer toLocaleDateString to client to prevent SSR hydration mismatch ([91eaa9d](https://github.com/demeesterroel/CarSharing/commit/91eaa9d300eb27c320281f2443b609bb03734f11))
- **dashboard:** guard paid_amount sign in receipt display ([ce0d588](https://github.com/demeesterroel/CarSharing/commit/ce0d588eb3c898201f2a2d599f39d194d9733269))
- **db:** disable FK checks during migrations and update test/seed imports ([cbcaa8b](https://github.com/demeesterroel/CarSharing/commit/cbcaa8b1367d5ce601d0f7c9e508130a7577c87f))
- **docker:** provide SESSION_PASSWORD placeholder for next build ([b2fced6](https://github.com/demeesterroel/CarSharing/commit/b2fced61d92043d7f1efc22bb3502d69a08ee1ba))
- **env:** lazy-validate env at first access, not at import time ([a06d6c4](https://github.com/demeesterroel/CarSharing/commit/a06d6c4a456b6fb7cc56ec8f8e8bf002ec42327b))
- **env:** remove process.cwd() — not available in edge runtime ([58a06b2](https://github.com/demeesterroel/CarSharing/commit/58a06b2889f8229c8a0315ecdf5e9b0e5ae4b680))
- exclude pwa service worker artifacts from docker build context ([032e977](https://github.com/demeesterroel/CarSharing/commit/032e977b704060c5925eef962f406c1c11164894))
- **middleware:** add /api/docs to PUBLIC_PATHS so spec is accessible without login ([4dbebcd](https://github.com/demeesterroel/CarSharing/commit/4dbebcd01166255b8ba0151131c74faebef8e3cd))
- nav drawer accessibility and grouped list react keys ([8b504e7](https://github.com/demeesterroel/CarSharing/commit/8b504e785c23f419bcb2fe248f994b5729c565a8))
- **nav:** remove redundant exit-cloak button from bottom tab bar ([#64](https://github.com/demeesterroel/CarSharing/issues/64)) ([6959a24](https://github.com/demeesterroel/CarSharing/commit/6959a24badf39f020ac1d843cf6f5ba84f81d6c8))
- NextResponse for 201, active checkbox, empty string to null for car fields ([bccb07f](https://github.com/demeesterroel/CarSharing/commit/bccb07fa7045ba9e1c5e43a82c91257d497af8ad))
- **offline:** badge recovery + RSC cache ignores search params ([89bb3d7](https://github.com/demeesterroel/CarSharing/commit/89bb3d78b81ade4cf3da7835226a345c49366b2c))
- **offline:** block /admin navigation when offline ([4bce14c](https://github.com/demeesterroel/CarSharing/commit/4bce14cdbb73f7f015df2d902e5b7bf24cfda249))
- **offline:** correct fuel query key + merge RSC caches ([6de0024](https://github.com/demeesterroel/CarSharing/commit/6de00249496abeb70d8736b26930eed722f16c17))
- **offline:** intercept form submit at &lt;form&gt; level instead of button type ([17e5104](https://github.com/demeesterroel/CarSharing/commit/17e51048965d889dfc93f8456c56f3fe26b9c0a1))
- **pwa:** add icon metadata so browser tab shows favicon ([2cd23dd](https://github.com/demeesterroel/CarSharing/commit/2cd23dd0e539f959c79031032eac9bd920fad1cd))
- **pwa:** add missing TypeScript SWC helpers to service worker ([91c5e84](https://github.com/demeesterroel/CarSharing/commit/91c5e84cfb73fd5abd9a07c8ae22def0916c7e92))
- **pwa:** capitalise AutoDelen consistently in page title ([13183e5](https://github.com/demeesterroel/CarSharing/commit/13183e5e79050bd4899cc1cbefcefad6610e6d15))
- **pwa:** exclude manifest.json, sw.js, and workbox assets from auth middleware ([aa344f8](https://github.com/demeesterroel/CarSharing/commit/aa344f8b778ff733dcfad251b5d981d4bf79b0be))
- **pwa:** exclude source.svg from SW precache ([36e8087](https://github.com/demeesterroel/CarSharing/commit/36e808756cc2e580ba9e58ab73e460f2e3004f38))
- readId integer guard, FuelFillupInput price_per_liter, reservations no dashboard invalidation ([7ec40e1](https://github.com/demeesterroel/CarSharing/commit/7ec40e1d939f91190814f975b2c8676a9d88f6c5))
- remove accidentally committed data symlink, move db into data/ ([f0a4633](https://github.com/demeesterroel/CarSharing/commit/f0a46331badc1d4dc33e78f518938479bf93f6ff))
- **routing:** remove incorrect !newValue guard in useQueryParam ([b1bf59f](https://github.com/demeesterroel/CarSharing/commit/b1bf59fc20126057d644842517ccf993cbce0b31))
- **routing:** wrap all URL-param pages in Suspense for Next.js 15 useSearchParams ([3104ca7](https://github.com/demeesterroel/CarSharing/commit/3104ca7cafe3fd7f07cce5ea5d6578dae8bd50d5))
- **scripts:** correct production URL to autodelen.bluette.be ([795ef92](https://github.com/demeesterroel/CarSharing/commit/795ef9298e679c0a4f31cfc6aa9810953a7a3268))
- show loading state on calendar page while reservations load ([7c50cc9](https://github.com/demeesterroel/CarSharing/commit/7c50cc9383effb55d05bfbb6034c4dbaa4f896e8))
- **ui:** align card designs and date formats across all pages ([#17](https://github.com/demeesterroel/CarSharing/issues/17)) ([#44](https://github.com/demeesterroel/CarSharing/issues/44)) ([29b8ed6](https://github.com/demeesterroel/CarSharing/commit/29b8ed6a76911aa1185e9af7ed0ccee88022f92c))
- **ui:** reverse filter toggle order to All | Mine on trips, fuel, expenses ([#41](https://github.com/demeesterroel/CarSharing/issues/41)) ([e863546](https://github.com/demeesterroel/CarSharing/commit/e863546754f8d70d3ef51722a13947228bace4a2)), closes [#14](https://github.com/demeesterroel/CarSharing/issues/14)
- validate year param in dashboard route to prevent NaN queries ([f18e524](https://github.com/demeesterroel/CarSharing/commit/f18e5245a9d5319b6c37b5ae7924d778abe499f9))

### ⚡ Performance

- **docker:** switch to node:20-slim to skip better-sqlite3 native compilation ([41a9d95](https://github.com/demeesterroel/CarSharing/commit/41a9d959ba97f2747771a453317557fc5731bfd0))

### 📖 Documentation

- i18n retrofit plans 04-09, car prefill, fuel location, auth design ([50804ae](https://github.com/demeesterroel/CarSharing/commit/50804ae5dfc18d0d5c5defde936ffc25e672ac02))
- **openapi:** expand spec to cover all API routes ([4085b74](https://github.com/demeesterroel/CarSharing/commit/4085b74c388e02f924935a1546f40c15d7f5f424))
- **plan-04:** add persistent BottomTabBar for trips and fuel ([11fae15](https://github.com/demeesterroel/CarSharing/commit/11fae15951e76cc4194e0868d7dad643ccf2df56))
- **plan-11:** auth gate Phase A implementation plan ([f4c9a93](https://github.com/demeesterroel/CarSharing/commit/f4c9a931f9538d429d05f8355bd952ed6b0267d4))
- **plans:** clarify offline scope — members write, admin/owner read-only ([cbf0c39](https://github.com/demeesterroel/CarSharing/commit/cbf0c39ca0c7dffc1a58def5357e46da2f7e5344))
- **plans:** offline Phase 1 and Phase 2 implementation plans ([0490ad2](https://github.com/demeesterroel/CarSharing/commit/0490ad2f60f500b4feb338e87b3895a1e0871acd))
- point NAMING.md UI-labels section to i18n module ([6732133](https://github.com/demeesterroel/CarSharing/commit/6732133edf253327a804722c745c76f7350f97bf))
- PWA icon & installation design spec ([#9](https://github.com/demeesterroel/CarSharing/issues/9)) ([3cc2a66](https://github.com/demeesterroel/CarSharing/commit/3cc2a66fe69cb13695c4588822be9ae4b43f67dc))
- PWA icon installation implementation plan ([#9](https://github.com/demeesterroel/CarSharing/issues/9)) ([9195877](https://github.com/demeesterroel/CarSharing/commit/9195877934d1ad985fe6a56c0dd80c2e2675fc1c))
- review plans — extract shared helpers, fix Next 15 breakage, optimize dashboard ([0e8f48b](https://github.com/demeesterroel/CarSharing/commit/0e8f48b6e056a8e742e4d8c2afb674cc0e6af6d4))
