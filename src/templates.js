
const fs = require("fs");
const path = require("path");
function hasRealTest(pkg) {
  const testScript = pkg?.scripts?.test;

  return Boolean(
    testScript &&
    !testScript.includes('echo "Error: no test specified"')
  );
}

function contributing(pkg, project) {
  const isNode = project
    ? ["javascript", "typescript"].includes(project.primary)
    : Boolean(pkg);

  const lines = [
    "# Contributing",
    "",
    "Thank you for considering contributing to this project!",
    "",
    "## Getting Started",
    "",
    "1. Fork the repository.",
    "2. Clone your fork.",
    "3. Create a new branch for your changes.",
    "",
    "## Setup",
    "",
  ];

  if (isNode) {
    lines.push(
      "Install dependencies:",
      "",
      "```bash",
      "npm install",
      "```",
      ""
    );
  } else {
    lines.push(
      "Follow the setup instructions for this project's language and tools.",
      ""
    );
  }

  lines.push(
    "## Making Changes",
    "",
    "- Keep changes focused.",
    "- Follow the existing code style.",
    "- Add or update tests when appropriate.",
    "- Update documentation when needed.",
    "",
    "## Testing",
    ""
  );

  if (isNode && hasRealTest(pkg)) {
    lines.push(
      "Run the tests:",
      "",
      "```bash",
      "npm test",
      "```",
      ""
    );
  } else {
    lines.push(
      "Run the project's relevant tests before submitting your changes.",
      ""
    );
  }

  lines.push(
    "## Pull Requests",
    "",
    "- Explain what your changes do.",
    "- Link related issues.",
    "- Describe how you tested your changes.",
    ""
  );

  return lines.join("\n");
}

function gitignore(pkg, project) {
  const isNode = project
    ? ["javascript", "typescript"].includes(project.primary)
    : Boolean(pkg);

  const lines = [
    "# Environment",
    ".env",
    ".env.*",
    "!.env.example",
    "",
    "# Logs",
    "*.log",
    "",
    "# Build output",
    "dist/",
    "build/",
    "",
    "# Operating systems",
    ".DS_Store",
    "Thumbs.db",
    "",
    "# Editors",
    ".vscode/",
    ".idea/",
  ];

  if (isNode) {
    lines.push(
      "",
      "# Node.js",
      "node_modules/",
      "npm-debug.log*",
      "yarn-debug.log*",
      "yarn-error.log*"
    );
  }

  return lines.join("\n") + "\n";
}

function security(pkg) {
  return `# Security Policy

## Reporting a Vulnerability

Please do not report security vulnerabilities through public issues.

If private vulnerability reporting is enabled, use the repository's GitHub Security tab to report the issue privately.

Include:
- A description of the vulnerability.
- Steps to reproduce it.
- Potential impact.
- Any suggested fixes.

## Response

The maintainers will review your report and work toward an appropriate resolution.
`;
}

function pullRequestTemplate() {
  return `## Description

Describe your changes.

## Related Issue

Closes #

## Testing

Describe how you tested your changes.

## Checklist

- [ ] I have tested my changes.
- [ ] I have updated the documentation if needed.
- [ ] My changes follow the project's existing style.
`;
}

function license(pkg) {
  const author = pkg?.author || "Project authors";

  return `MIT License

Copyright (c) ${new Date().getFullYear()} ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
`;
}

function readme(pkg, project) {
  const isNode = ["javascript", "typescript"].includes(project?.primary) ||
    (!project && Boolean(pkg));

  const isPython = project?.primary === "python";
  const frameworks = project?.frameworks || [];
  const scripts = pkg?.scripts || {};

  const name = pkg?.name || "my-project";
  const description =
    pkg?.description || "Describe what this project does.";

  const lines = [
    `# ${name}`,
    "",
    description,
    "",
  ];

  const frameworkNames = {
    nextjs: "Next.js",
    react: "React",
    express: "Express",
    vue: "Vue",
    angular: "Angular",
    svelte: "Svelte",
    nestjs: "NestJS",
    nuxt: "Nuxt",
    django: "Django",
    flask: "Flask",
    fastapi: "FastAPI",
  };

  const detectedFrameworks = frameworks
    .map((framework) => frameworkNames[framework])
    .filter(Boolean);

  if (detectedFrameworks.length > 0) {
    lines.push(
      "## Framework",
      "",
      `This project uses ${detectedFrameworks.join(", ")}.`,
      ""
    );
  }

  lines.push("## Installation", "");

  if (isNode) {
    lines.push(
      "```bash",
      "npm install",
      "```",
      ""
    );
  } else if (isPython) {
    lines.push(
      "Create and activate a virtual environment:",
      "",
      "```bash",
      "python -m venv .venv",
      "```",
      ""
    );

    if (fs.existsSync("requirements.txt")) {
      lines.push(
        "Install dependencies:",
        "",
        "```bash",
        "python -m pip install -r requirements.txt",
        "```",
        ""
      );
    } else if (fs.existsSync("pyproject.toml")) {
      lines.push(
        "Install the project and its dependencies using the package manager configured in pyproject.toml.",
        ""
      );
    } else if (fs.existsSync("Pipfile")) {
      lines.push(
        "Install dependencies using Pipenv:",
        "",
        "```bash",
        "pipenv install",
        "```",
        ""
      );
    } else {
      lines.push(
        "Add the Python dependencies and installation instructions for this project.",
        ""
      );
    }
  } else {
    lines.push(
      "Add the installation instructions for this project here.",
      ""
    );
  }

  if (
    isPython &&
    frameworks.includes("django") &&
    fs.existsSync("manage.py")
  ) {
    lines.push(
      "## Usage",
      "",
      "Start the development server:",
      "",
      "```bash",
      "python manage.py runserver",
      "```",
      ""
    );
  } else if (isPython && frameworks.includes("flask")) {
    lines.push(
      "## Usage",
      "",
      "Start the development server (adjust the module name if needed):",
      "",
      "```bash",
      "flask --app app run",
      "```",
      ""
    );
  } else if (isPython && frameworks.includes("fastapi")) {
    lines.push(
      "## Usage",
      "",
      "Start the development server (adjust the module name if needed):",
      "",
      "```bash",
      "fastapi dev main.py",
      "```",
      ""
    );
  } else if (isNode && (scripts.dev || scripts.start)) {
    lines.push("## Usage", "");

    if (frameworks.includes("express") || frameworks.includes("nestjs")) {
      lines.push("Start the application server:");
    } else if (frameworks.includes("nextjs")) {
      lines.push("Start the development server:");
    } else {
      lines.push("Start the application:");
    }

    lines.push(
      "",
      "```bash",
      scripts.dev ? "npm run dev" : "npm start",
      "```",
      ""
    );
  }

  if (isNode && scripts.build) {
    lines.push(
      "## Build",
      "",
      "```bash",
      "npm run build",
      "```",
      ""
    );
  }

  if (
    isNode &&
    frameworks.includes("nextjs") &&
    scripts.start &&
    scripts.build
  ) {
    lines.push(
      "## Production",
      "",
      "Build and start the production server:",
      "",
      "```bash",
      "npm run build",
      "npm start",
      "```",
      ""
    );
  }

  if (isNode && hasRealTest(pkg)) {
    lines.push(
      "## Tests",
      "",
      "```bash",
      "npm test",
      "```",
      ""
    );
  } else if (!isPython && !isNode) {
    lines.push(
      "## Tests",
      "",
      "Add instructions explaining how to run this project's tests.",
      ""
    );
  }

  lines.push(
    "## Project Details",
    "",
    "Add more information about the project, its features, and its structure.",
    "",
    "## Contributing",
    "",
    "See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.",
    ""
  );

  return lines.join("\n");
}

function codeOfConduct(pkg) {
  return `# Code of Conduct

## Our Pledge

We are committed to providing a welcoming and inclusive environment for everyone.

## Expected Behavior

- Be respectful and considerate.
- Accept constructive feedback.
- Focus on what is best for the community.

## Unacceptable Behavior

- Harassment or discrimination.
- Personal attacks or insulting comments.
- Publishing private information without permission.

## Enforcement

Project maintainers are responsible for clarifying and enforcing these standards.
`;
}

function bugReport() {
  return `name: Bug report
description: Report a problem
title: "[Bug]: "
labels: ["bug"]
body:
  - type: textarea
    attributes:
      label: Describe the bug
      description: A clear description of the problem.
    validations:
      required: true
  - type: textarea
    attributes:
      label: Steps to reproduce
    validations:
      required: true
  - type: textarea
    attributes:
      label: Expected behavior
    validations:
      required: true
`;
}

function featureRequest() {
  return `name: Feature request
description: Suggest an idea
title: "[Feature]: "
labels: ["enhancement"]
body:
  - type: textarea
    attributes:
      label: Is your feature request related to a problem?
    validations:
      required: true
  - type: textarea
    attributes:
      label: Describe the solution you'd like
    validations:
      required: true
  - type: textarea
    attributes:
      label: Additional context
`;
}


function ci(pkg, project) {
  const primary = project?.primary || (pkg ? "javascript" : "unknown");
  const root = process.cwd();
  const has = (file) => fs.existsSync(path.join(root, file));

  const read = (file) => {
    try {
      return fs.readFileSync(path.join(root, file), "utf8");
    } catch {
      return "";
    }
  };

  const lines = [
    "name: CI",
    "",
    "on:",
    "  push:",
    "  pull_request:",
    "",
    "jobs:",
    "  build:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - name: Checkout repository",
    "        uses: actions/checkout@v4",
  ];

  if (["javascript", "typescript"].includes(primary)) {
    if (!pkg) return null;

    lines.push(
      "",
      "      - name: Setup Node.js",
      "        uses: actions/setup-node@v4",
      "        with:",
      "          node-version: 20",
      "",
      "      - name: Install dependencies",
      "        run: npm install"
    );

    if (hasRealTest(pkg)) {
      lines.push(
        "",
        "      - name: Run tests",
        "        run: npm test"
      );
    }

    if (pkg.scripts?.build) {
      lines.push(
        "",
        "      - name: Build project",
        "        run: npm run build"
      );
    }
  } else if (primary === "python") {
    lines.push(
      "",
      "      - name: Setup Python",
      "        uses: actions/setup-python@v5",
      "        with:",
      "          python-version: '3.x'"
    );

    if (has("requirements.txt")) {
      lines.push(
        "",
        "      - name: Install dependencies",
        "        run: |",
        "          python -m pip install --upgrade pip",
        "          pip install -r requirements.txt"
      );
    } else if (has("pyproject.toml")) {
      const pyproject = read("pyproject.toml");

      if (/\[build-system\]/.test(pyproject)) {
        lines.push(
          "",
          "      - name: Install dependencies",
          "        run: pip install -e ."
        );
      }
    }

    const hasPythonTests =
      has("pytest.ini") ||
      has("tox.ini") ||
      has("tests") ||
      fs.readdirSync(root).some((file) =>
        /^test_.*\.py$/.test(file)
      );

    if (hasPythonTests) {
      lines.push(
        "",
        "      - name: Run tests",
        "        run: pytest"
      );
    }
  } else if (primary === "php") {
    if (!has("composer.json")) return null;

    const composer = JSON.parse(read("composer.json") || "{}");

    lines.push(
      "",
      "      - name: Setup PHP",
      "        uses: shivammathur/setup-php@v2",
      "        with:",
      "          php-version: '8.3'",
      "",
      "      - name: Install dependencies",
      "        run: composer install --no-interaction --prefer-dist"
    );

    if (
      composer.scripts?.test ||
      has("phpunit.xml") ||
      has("phpunit.xml.dist")
    ) {
      lines.push(
        "",
        "      - name: Run tests",
        "        run: composer test"
      );
    }
  } else if (primary === "java") {
    lines.push(
      "",
      "      - name: Setup Java",
      "        uses: actions/setup-java@v4",
      "        with:",
      "          distribution: temurin",
      "          java-version: '21'"
    );

    if (has("pom.xml")) {
      const command = has("mvnw")
        ? "./mvnw"
        : "mvn";

      lines.push(
        "",
        "      - name: Build and test",
        `        run: ${command} -B verify`
      );
    } else if (has("gradlew") || has("build.gradle") || has("build.gradle.kts")) {
      const command = has("gradlew")
        ? "./gradlew"
        : "gradle";

      lines.push(
        "",
        "      - name: Build and test",
        `        run: ${command} build`
      );
    } else {
      return null;
    }
  } else if (primary === "rust") {
    if (!has("Cargo.toml")) return null;

    lines.push(
      "",
      "      - name: Setup Rust",
      "        uses: dtolnay/rust-toolchain@stable",
      "",
      "      - name: Build",
      "        run: cargo build --verbose",
      "",
      "      - name: Run tests",
      "        run: cargo test --verbose"
    );
  } else if (primary === "cpp") {
    if (has("CMakeLists.txt")) {
      lines.push(
        "",
        "      - name: Setup CMake",
        "        uses: lukka/get-cmake@latest",
        "",
        "      - name: Configure",
        "        run: cmake -S . -B build",
        "",
        "      - name: Build",
        "        run: cmake --build build --config Release"
      );

      const cmake = read("CMakeLists.txt");

      if (/enable_testing\s*\(|include\s*\(\s*CTest/i.test(cmake)) {
        lines.push(
          "",
          "      - name: Run tests",
          "        run: ctest --test-dir build --output-on-failure"
        );
      }
    } else if (has("Makefile")) {
      lines.push(
        "",
        "      - name: Build",
        "        run: make"
      );
    } else {
      return null;
    }
  } else {
    return null;
  }

  return lines.join("\n") + "\n";
}


module.exports = {
  contributing,
  gitignore,
  security,
  pullRequestTemplate,
  license,
  readme,
  codeOfConduct,
  bugReport,
  featureRequest,
  ci,
};
