// Validate every root-level *.yaml spec in one Node process, the same way
// `swagger-cli validate` does (SwaggerParser.validate with default options),
// and report every failure instead of stopping at the first one.
//
// Setup (same dependency CI installs):  npm install swagger-cli
// Usage:                                node scripts/validate-all.js [dir]
//   dir defaults to the repository root. Exit code is 1 if any file fails.
//
// On WSL with only the Windows node.exe available, pass Windows paths:
//   node.exe "$(wslpath -w scripts/validate-all.js)" "$(wslpath -w .)"
const path = require("path");
const fs = require("fs");
const SwaggerParser = require("@apidevtools/swagger-parser");

const dir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
const files = fs.readdirSync(dir).filter(f => f.endsWith(".yaml")).sort();

(async () => {
  let failed = 0;
  for (const f of files) {
    try {
      await new SwaggerParser().validate(path.join(dir, f));
    } catch (e) {
      failed++;
      console.log(`FAIL ${f}\n  ${String(e.message).split("\n").slice(0, 6).join("\n  ")}`);
    }
  }
  console.log(`validated ${files.length}, failed ${failed}`);
  process.exit(failed ? 1 : 0);
})();
