# 5GC APIs Repository

## Repository purpose

This is a frozen Release 19 reference repository for 3GPP OpenAPI 3.0 specifications: 472 root-level YAML files imported unmodified from the 3GPP Forge repository (tag `TSG113-Rel19`, September 2026). The work primarily consists of YAML specifications and a small set of RFC 5234 ABNF custom-header definitions. It is not an application codebase.

## Build and validation

CI is the GitHub Actions workflow `.github/workflows/validate.yml`: on every push and pull request it installs `swagger-cli` and runs `scripts/validate-all.js` against every root-level YAML file. The upstream `.circleci/config.yml` runs the same check with `swagger-cli`.

Install the validator as CI does:

```sh
npm install swagger-cli
```

Validate one specification:

```sh
npx swagger-cli validate TS29510_Nnrf_NFDiscovery.yaml
```

Validate the same full set as CI:

```sh
for i in ./*.yaml; do npx swagger-cli validate "$i" || exit 1; done
```

To validate all files in one process and list every failure (faster, same validator), run `node scripts/validate-all.js` after `npm install swagger-cli`.

There is no unit-test suite or application build. For spec changes, validation of the changed file is the targeted check, followed by the full loop for repository-wide changes.

## High-level layout

- API specifications are root-level `TS*.yaml` files. The filename format identifies the 3GPP specification series and service/capability, for example `TS29510_Nnrf_NFDiscovery.yaml`.
- `TS29571_CommonData.yaml` contains common data types for 5G Service-Based Interfaces.
- `TS29122_CommonData.yaml` contains shared types for SCEF/CAPIF and NEF-related APIs.
- Domain-specific common-data files are also reused across related specifications, such as `TS26510_CommonData.yaml` (media delivery), `TS26512_CommonData.yaml`, `TS26532_CommonData.yaml`, `TS26264_CommonData.yaml`, and `TS29222`/`TS29522` families.
- `paths: {}` marks a schema-only data-model file (44 files). Non-empty `paths` defines an OpenAPI service API.
- Root-level `TS*.abnf` files define custom HTTP header syntax; they are not OpenAPI specifications.
- `.github/workflows/validate.yml` is the authoritative CI validation for the fork; `.circleci/config.yml` is the upstream equivalent.
- `README.md` organizes APIs by NF/application function, lists every YAML file once, and links each to the Swagger Editor loader with `&repo=bertuola/5GC_APIs&branch=Rel-19`.
- `.github/copilot/yaml-specs.instructions.md` contains path-specific guidance for editing `*.yaml`.

## 3GPP and OpenAPI conventions

- Preserve the frozen Release 19 scope. Only change a spec to fix an OpenAPI validation error or a demonstrable deviation from the corresponding published 3GPP specification text. Do not add endpoints, schemas, capabilities, or features that are not present in the published specification.
- Before defining a schema, search `TS29571_CommonData.yaml`, `TS29122_CommonData.yaml`, and the relevant domain common-data file for an existing type.
- Use relative cross-file references in the form:

  ```yaml
  $ref: 'TS29571_CommonData.yaml#/components/schemas/NfInstanceId'
  ```

- Trace reused types by searching the exact `$ref` target across the repository.
- Use `openapi: 3.0.0` (SA5 `TS28*` files use `openapi: 3.0.1`). Preserve the specification's `info.version`, including `-alpha.N` versions when present.
- Every specification normally includes `externalDocs` pointing to the matching 3GPP TS archive entry.
- Service specs use `{apiRoot}/<service-path>/<version>` server URL variables and OAuth2 service/security patterns where applicable.
- Forward-compatible enumerations use `anyOf` with fixed values plus a string catch-all:

  ```yaml
  MyEnum:
    anyOf:
      - type: string
        enum: [VALUE_A, VALUE_B]
      - type: string
        description: Forward-compatibility extension string.
  ```

- Reusable nullable types commonly follow the repository convention of a base schema plus an `Rm` suffixed variant with `nullable: true`.

## Reference lookup workflow

- Start schema searches in `TS29571_CommonData.yaml` for 5G Service-Based Interface types and `TS29122_CommonData.yaml` for SCEF/CAPIF/NEF shared types.
- Search domain common-data files before adding a new domain-specific schema. Examples include `TS26510_CommonData.yaml`, `TS26512_CommonData.yaml`, `TS26532_CommonData.yaml`, `TS29122_CommonData.yaml`, and the relevant `TS29222` or `TS29522` files.
- For a known schema, search `TypeName:` with the trailing colon. For a known `$ref`, search the complete `TS...yaml#/components/schemas/TypeName` string to find every consumer.
- Resolve each external `$ref` from the YAML file containing the reference. Relative references point to another root-level spec; do not replace them with inline schemas.
- When checking an endpoint, inspect `paths` and `operationId` in the identified service spec. Server URLs in these specs normally use `{apiRoot}` and identify the service and API major version.

## Release and version constraints

- The repository is frozen at Release 19 / September 2026 (3GPP Forge tag `TSG113-Rel19`). Do not change release identifiers or add capabilities described only in newer releases (Rel-20).
- API versions are separate from the repository release and are recorded in `info.version` as `major.minor.patch`, often with `-alpha.N` for draft API versions.
- Preserve `externalDocs` and its 3GPP TS number/version when editing an existing specification.
- Filename conventions identify the source 3GPP series and service:
  - `TS29...` for 3GPP 29-series service specifications
  - `TS28...` for OAM/network resource model specifications
  - `TS26...` for media delivery, 5G media streaming and real-time media specifications
  - `TS24...` for application enablement APIs (edge, AIMLE, NSCE, ADAE, MCLoc, ...)
- Only modify a spec when there is a validation failure or a known deviation from the published 3GPP text. Do not use repository-wide changes to modernize formatting or OpenAPI conventions.

## ABNF custom-header files

- Root-level `TS*.abnf` files define RFC 5234 grammar for 3GPP custom HTTP headers.
- Do not treat ABNF files as OpenAPI YAML or include them in YAML validation loops.
- Preserve existing production-style and extension-style rules already defined in the file being edited. Make header grammar changes only to correct a documented 3GPP ABNF deviation.

## Editing and verification

- Search for the exact schema or endpoint name before claiming that it exists.
- Validate after every YAML edit with `npx swagger-cli validate <file>.yaml`.
- Inspect cross-file references after moving or renaming schemas; unresolved references cause validation failures.
- Use the existing 3GPP version and terminology in surrounding descriptions; do not invent names or paths.
