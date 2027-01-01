
const fs = require("fs");
const path = require("path");

function detectProject() {
  const root = process.cwd();

  const has = (file) => fs.existsSync(path.join(root, file));

  function readJson(file) {
    try {
      return JSON.parse(
        fs.readFileSync(path.join(root, file), "utf8")
      );
    } catch {
      return {};
    }
  }

  const detected = [];
  const frameworks = [];

  if (has("tsconfig.json")) detected.push("typescript");

  if (has("package.json")) {
    detected.push("javascript");

    const pkg = readJson("package.json");
    const dependencies = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
      ...pkg.peerDependencies,
    };

    const frameworkMap = {
      next: "nextjs",
      react: "react",
      express: "express",
      vue: "vue",
      "@angular/core": "angular",
      svelte: "svelte",
      "@nestjs/core": "nestjs",
      nuxt: "nuxt",
    };

    for (const [dependency, framework] of Object.entries(frameworkMap)) {
      if (dependencies[dependency]) {
        frameworks.push(framework);
      }
    }
  }

  if (
    has("requirements.txt") ||
    has("pyproject.toml") ||
    has("Pipfile")
  ) {
    detected.push("python");

    let pythonDependencies = "";

    for (const file of ["requirements.txt", "pyproject.toml", "Pipfile"]) {
      if (has(file)) {
        pythonDependencies +=
          fs.readFileSync(path.join(root, file), "utf8") + "\n";
      }
    }

    const pythonFrameworks = {
      django: "django",
      flask: "flask",
      fastapi: "fastapi",
    };

    for (const [dependency, framework] of Object.entries(
      pythonFrameworks
    )) {
      const pattern = new RegExp(`\\b${dependency}\\b`, "i");

      if (pattern.test(pythonDependencies)) {
        frameworks.push(framework);
      }
    }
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
    frameworks: [...new Set(frameworks)],
  };
}

module.exports = { detectProject };
