
const fs = require("fs");
const path = require("path");

function detectProject() {
  const root = process.cwd();

  const has = (file) => fs.existsSync(path.join(root, file));

  const detected = [];

  if (has("tsconfig.json")) detected.push("typescript");

  if (has("package.json")) {
    detected.push("javascript");
  }

  if (has("requirements.txt") || has("pyproject.toml") || has("Pipfile")) {
    detected.push("python");
  }

  if (has("composer.json")) detected.push("php");

  if (
    has("pom.xml") ||
    has("build.gradle") ||
    has("build.gradle.kts")
  ) {
    detected.push("java");
  }

  if (has("Cargo.toml")) detected.push("rust");

  if (has("CMakeLists.txt") || has("Makefile")) {
    detected.push("cpp");
  }

  if (
    has("index.html") ||
    has("vite.config.js") ||
    has("next.config.js")
  ) {
    detected.push("web");
  }

  return {
    types: [...new Set(detected)],
    primary: detected.includes("typescript")
      ? "typescript"
      : detected.includes("javascript")
        ? "javascript"
        : detected[0] || "unknown",
  };
}

module.exports = { detectProject };
