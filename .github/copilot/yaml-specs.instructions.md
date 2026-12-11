---
applyTo: "*.yaml"
---

# OpenAPI YAML Specification Editing

When editing or creating YAML spec files in this repository:

1. **Validate after changes**: Run `npx swagger-cli validate <file>.yaml`
2. **Reuse existing types**: Check `TS29571_CommonData.yaml`, `TS29122_CommonData.yaml` and the relevant domain common-data file (e.g. `TS26510_CommonData.yaml`) before defining new schemas.
3. **Enum pattern**: Always use `anyOf` with a fixed list plus a catch-all string for forward compatibility.
4. **Cross-references**: Use relative file paths: `$ref: 'TS29571_CommonData.yaml#/components/schemas/TypeName'`
5. **This is a frozen release (Release 19)**: Only make spec-conformant corrections. Do not add new features or endpoints.
