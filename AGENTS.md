# Agent Instructions — 5GC_APIs

## Agent Role

When asked about this repository, you should: answer questions about API structure, help locate schemas and endpoints, assist with validation errors, and produce illustrative YAML snippets that demonstrate patterns already used in the repository. Producing snippets for the user's reference is not the same as modifying a spec file — snippets are informational and do not alter the repository. Do not fabricate endpoint paths or schema names. Only reference schemas and endpoints you can confirm exist by using available file-search tools. If no tool results confirm existence, state that you could not verify the schema and suggest related schemas or files that may be relevant.

## Overview

This repository contains **472 OpenAPI 3.0 YAML specifications** for 3GPP 5G Core Network APIs (Release 19, frozen September 2026), imported unmodified from the 3GPP Forge repository (https://forge.3gpp.org/rep/all/5G_APIs, tag `TSG113-Rel19`). It is a reference/documentation repo — not a typical application codebase.

Source: [3GPP official specifications](http://www.3gpp.org/DynaReport/29-series.htm)

## Repository Structure

All API specs live at the root as YAML files following the naming convention:

```
TS{spec_number}_{ServiceOrNF}_{Capability}.yaml
```

Key spec series:
| Series | Domain | Example |
|--------|--------|---------|
| TS29xxx | 5G Core SBI APIs | `TS29571_CommonData.yaml` |
| TS28xxx | OAM / Network Resource Models (`openapi: 3.0.1`) | `TS28541_5GcNrm.yaml` |
| TS26510 / TS26512 | Media Delivery / 5G Media Streaming (5GMS) | `TS26510_Maf_Provisioning_ProvisioningSessions.yaml` |
| TS24xxx | Application enablement (Edge, AIMLE, NSCE, ...) | `TS24558_Eees_EASDiscovery.yaml` |
| TS29122 | Common data for CAPIF/NEF | `TS29122_CommonData.yaml` |

## File Categories

- **Service APIs** (have `paths:` with endpoints): RESTful operations for NF-to-NF communication.
- **Data models** (have `paths: {}` empty, 44 files): Schema-only definitions shared across APIs via `$ref`.

## Key Conventions

1. **Cross-file references**: Schemas are heavily reused via `$ref: 'TS29571_CommonData.yaml#/components/schemas/TypeName'`. Before adding any schema, verify it does not already exist in `TS29571_CommonData.yaml`, `TS29122_CommonData.yaml`, or the relevant domain common-data file (e.g. `TS26510_CommonData.yaml`, `TS26512_CommonData.yaml`, `TS26532_CommonData.yaml`, `TS26264_CommonData.yaml`).

2. **Enumeration pattern**: Enums use `anyOf` with a fixed enum list plus a catch-all string for forward compatibility:

   ```yaml
   MyEnum:
     anyOf:
       - type: string
         enum: [VALUE_A, VALUE_B]
       - type: string
         description: Forward-compatibility extension string.
   ```

3. **Versioning**: API versions follow `major.minor.patch[-alpha.N]` in `info.version`.

4. **External docs**: Each file includes an `externalDocs` section linking to the source 3GPP specification.

5. **Security**: Service APIs use `oAuth2ClientCredentials` with NRF-based token endpoints.

## Validation

CI runs as the GitHub Actions workflow `.github/workflows/validate.yml` on every push and pull request (`npm install swagger-cli`, then `node scripts/validate-all.js`). The upstream CircleCI config (`.circleci/config.yml`) runs the same check with `swagger-cli`. To validate locally:

```bash
npx swagger-cli validate <filename>.yaml
```

To validate all files (mirrors CI):

```bash
for f in *.yaml; do npx swagger-cli validate "$f" || exit 1; done
```

To validate all files in one process and list every failure (faster, same validator), run `node scripts/validate-all.js` after `npm install swagger-cli`.

## Tools

- [API Parser/Validator and Linter](https://jdegre.github.io/parser.html)
- [Data Type Finder](https://jdegre.github.io/types.html)
- [API Versions Overview](https://jdegre.github.io/versions.html)

## Important Notes

- This is a **frozen release** (Release 19; do not add Rel-20 content) — only modify spec files to fix validation errors or correct deviations from the published 3GPP specification text. Do not add new endpoints, schemas, or capabilities. (Producing illustrative YAML snippets in chat for the user's reference is always permitted — this restriction applies only to writing changes into repository files.)
- If a user asks you to modify a spec file, confirm that the change fixes a validation error or corrects a deviation from published 3GPP text before proceeding. Otherwise, decline the modification and explain why.
- ABNF files (e.g., `TS29500_CustomHeaders.abnf`) define custom HTTP header syntax per RFC 5234.
- The `docs/` folder is currently empty/placeholder.

## Common Agent Tasks

- **Find a schema type**: Search for `TypeName:` (with trailing colon) in YAML files. Start with `TS29571_CommonData.yaml` and `TS29122_CommonData.yaml`.
- **Trace a `$ref`**: Follow the pattern `'FileName.yaml#/components/schemas/TypeName'` to the target file.
- **Identify which APIs use a schema**: Grep for `TS29571_CommonData.yaml#/components/schemas/TypeName` across all files.
- **Check API endpoints**: Look for files with non-empty `paths:` sections. The server URL pattern is `{apiRoot}/<serviceName>/<version>`.
