# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

A reference collection of 3GPP OpenAPI specifications (Release 19, September 2026, **frozen**; imported unmodified from 3GPP Forge tag `TSG113-Rel19`): 472 root-level `TS*.yaml` files from 116 3GPP TSs, plus four RFC 5234 ABNF custom-header files (`TS29500/29502/29504/29573_CustomHeaders.abnf`). Nothing is built or deployed here and there is no test suite. Validation is the only check. `AGENTS.md` and `.github/copilot-instructions.md` hold the same project rules. Keep all three in sync if you change one.

## Scope rules (from AGENTS.md / Copilot instructions)

- Only modify a spec to fix a validation error or a demonstrable deviation from the published 3GPP TS text. Do not add endpoints, schemas, capabilities, or newer-release (Rel-20) features. If a requested change is neither, decline and explain why. Illustrative YAML snippets in chat are always fine.
- Never fabricate schema names or paths. Confirm existence by searching (`TypeName:` with trailing colon). If you cannot confirm a name, say so and point to related files.
- Before defining any schema, check `TS29571_CommonData.yaml`, `TS29122_CommonData.yaml`, and the relevant domain common-data file.

## Validation (mirrors CI)

CI on the fork is the GitHub Actions workflow `.github/workflows/validate.yml`: it runs on every push and pull request, does `npm install swagger-cli`, then runs `scripts/validate-all.js`. `.circleci/config.yml` is the upstream CircleCI setup (same check, stops at the first failure), kept unchanged and not connected for the fork.

```bash
npm install swagger-cli                      # what CI does
npx swagger-cli validate TS29510_Nnrf_NFDiscovery.yaml   # single file
for i in ./*.yaml; do npx swagger-cli validate "$i" || exit 1; done   # full CI loop
```

`swagger-cli validate` resolves external `$ref`s, so a single file only validates if every file it references is present and valid too. After editing a common-data file, validate its consumers as well (or run the full loop). All 472 files passed validation at import.

This WSL environment has no Linux `node`; only the Windows `node.exe`/`npm` are on the PATH. Running 472 separate `npx` processes through WSL interop is very slow. Use `scripts/validate-all.js` instead: it calls `@apidevtools/swagger-parser`'s `validate()` (the library behind `swagger-cli validate`) on every file in one process, reports all failures, and covers the full set in about 7 minutes. After `npm install swagger-cli`, run `node.exe "$(wslpath -w scripts/validate-all.js)" "$(wslpath -w .)"`. `.gitignore` keeps the npm files out of git.

## Architecture: how the specs fit together

- **Filename = spec + service.** `TS{spec}_{ServiceOrNF}_{Capability}.yaml`, e.g. `TS29510_Nnrf_NFDiscovery.yaml`. One 3GPP TS often maps to several files (e.g. `TS29522_*` = NEF northbound APIs, `TS29222_*` = CAPIF, `TS29549_*` = SEAL, `TS29482_*`/`TS24560_*` = AIMLE).
- **Service APIs vs data models.** Files with a non-empty `paths:` define REST operations. 44 files have `paths: {}` and exist only to export `components/schemas` to other files (e.g. the deprecated `TS26512_M5_DynamicPolicies.yaml` / `TS26512_M5_NetworkAssistance.yaml`).
- **Shared-type hubs.** Cross-file reuse happens through relative refs such as `$ref: 'TS29571_CommonData.yaml#/components/schemas/Snssai'`. By reference count, the hubs are:
  - `TS29571_CommonData.yaml` (~23k refs): core 5G SBI types
  - `TS29122_CommonData.yaml` (~15k refs): SCEF / NEF / CAPIF northbound types
  - `TS28623_ComDefs.yaml` and `TS28623_GenericNrm.yaml`: the SA5 OAM base
  - Domain common files: `TS26510_CommonData.yaml` (media delivery, used by the `TS26510_Maf_*` and 5GMS APIs), `TS26512_CommonData.yaml` (5GMS), `TS26532_CommonData.yaml` (data collection), and `TS26264_CommonData.yaml` (AR avatars)

  Service specs also reference each other directly (e.g. `TS29572_Nlmf_Location.yaml`, `TS29520_Nnwdaf_EventsSubscription.yaml`). An edit to a hub can break many files.
- **Two style families:**
  - **CT4/CT3/CT1/SA4 SBI and northbound specs (TS29xxx, TS24xxx, TS26xxx, TS32291).** They use `openapi: 3.0.0`, servers like `{apiRoot}/nnrf-disc/v1`, and `oAuth2ClientCredentials` security with NRF token URLs. Enums are forward-compatible `anyOf` (fixed `enum` + catch-all string). Nullable variants are separate `...Rm` schemas with `nullable: true`.
  - **SA5 OAM specs (TS28xxx, 39 files).** These are NRMs (Network Resource Models) and MnS (Management Services). They use `openapi: 3.0.1` and servers like `{MnSRoot}/ProvMnS/{MnSVersion}/...`, and they build on `TS28623_*` definitions. Don't apply the SBI conventions to them.
- `info.version` follows `major.minor.patch[-alpha.N]`. Preserve it as published. Each file has `externalDocs` linking to its 3GPP TS.
- `README.md` is the human index. It groups APIs by NF and lists every YAML file exactly once, each linked to the Swagger Editor loader `jdegre.github.io/loader.html?yaml=<file>&repo=bertuola/5GC_APIs&branch=Rel-19`. The loader defaults to `jdegre/5GC_APIs`, so links need the `repo`/`branch` parameters to reach this fork. Update the README if a file is added, renamed or removed.

## Git / environment notes

- Remotes: `origin` is the fork `https://github.com/bertuola/5GC_APIs` (push here). It has `Rel-18` (the fork's default branch) and `Rel-19` (this release). `upstream` is the original `https://github.com/jdegre/5GC_APIs` with per-release branches `Rel-15` … `Rel-18`.
- The official 3GPP source is Forge `https://forge.3gpp.org/rep/all/5G_APIs` (tags `TSG<nn>-Rel<nn>`; Rel-20 is open there). This branch is `TSG113-Rel19`; the Rel-18 branch is `TSG103-Rel18`.
- Committed files use LF line endings, enforced by `.gitattributes` (`* text=auto eol=lf`). Older working trees on `/mnt/d` may still show CRLF-only diffs. Use `git diff --ignore-cr-at-eol` to see real changes. Don't commit mass line-ending changes.
