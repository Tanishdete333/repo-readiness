
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const {
  runChecks,
  assessGitignore,
  assessCI,
  assessReadme,
  assessLicense,
  assessContributing,
  assessSecurity,
  assessCodeOfConduct,
  assessPullRequestTemplate,
  assessIssueTemplates,
} = require("../src/score");


function testFile(filename, content, assessment, expectedScore) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);
    fs.writeFileSync(filename, content);
    assert.strictEqual(assessment(filename), expectedScore);
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
function testRunChecks(project, files, callback) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    for (const [filename, content] of Object.entries(files)) {
      const fullPath = path.join(dir, filename);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content);
    }

    callback(runChecks(project));
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
function testIssueTemplates(files, expectedScore) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    const templateDir = ".github/ISSUE_TEMPLATE";
    fs.mkdirSync(templateDir, { recursive: true });

    for (const [filename, content] of Object.entries(files)) {
      const fullPath = path.join(templateDir, filename);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content);
    }

    assert.strictEqual(
      assessIssueTemplates(templateDir),
      expectedScore
    );
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function testCI(projectFiles, workflow, expectedScore) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    fs.mkdirSync(".github/workflows", { recursive: true });

    for (const [filename, content] of Object.entries(projectFiles)) {
      const fullPath = path.join(dir, filename);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content);
    }

    if (workflow !== null) {
      fs.writeFileSync(".github/workflows/ci.yml", workflow);
    }

    assert.strictEqual(
      assessCI(".github/workflows", { primary: "javascript" }),
      expectedScore
    );
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
function testRustCI(projectFiles, workflow, expectedScore) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    fs.mkdirSync(".github/workflows", { recursive: true });

    for (const [filename, content] of Object.entries(projectFiles)) {
      const fullPath = path.join(dir, filename);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content);
    }

    fs.writeFileSync(".github/workflows/ci.yml", workflow);

    assert.strictEqual(
      assessCI(".github/workflows", { primary: "rust" }),
      expectedScore
    );
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const completeReadme = `
# Demo Project

This is a useful project description that explains what the project does.

## Installation
Run npm install to install dependencies.

## Usage
Run npm start to launch the project.

## Features
Supports multiple useful features.

## Contributing
Contributions are welcome.
`;

const completeContributing = `
# Contributing

## Setup
Fork and clone the repository.
Install dependencies using npm install.

## Contribution workflow
Create a branch, make changes, commit them and open a pull request.

## Testing
Run the tests using npm test.

## Pull requests
Describe your changes clearly and explain what you have tested.
`;

const completeSecurity = `
# Security Policy

## Reporting a Vulnerability
Please report security vulnerabilities privately through the repository's Security tab.
Include a description, impact, and steps to reproduce.

## Response
We will acknowledge your report and respond with updates about resolution.
`;

const completeCodeOfConduct = `
# Code of Conduct

## Our Standards
We expect respectful behaviour from all community members.

## Unacceptable Behaviour
Harassment, discrimination, and abusive behaviour are not acceptable.

## Reporting
Please report any incident or violation to the project maintainers.

## Enforcement
Maintainers may issue warnings or temporary bans for violations.
`;

const completePullRequest = `
## Description

Describe the changes made in this pull request.

## Related Issue

Closes #

## Testing

Describe how you tested these changes.

## Checklist

- [ ] I have tested my changes.
- [ ] I have updated the documentation if needed.
- [ ] My changes follow the project's contribution guidelines.
`;

const completeLicense = `
MIT License

Copyright (c) 2027 Repo Readiness

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files, to deal in the Software
without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies.

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
`;

// README tests

test("empty README receives zero points", () => {
  testFile("README.md", "", assessReadme, 0);
});

test("complete README receives ten points", () => {
  testFile("README.md", completeReadme, assessReadme, 10);
});

test("README without a meaningful description loses description points", () => {
  testFile(
    "README.md",
    completeReadme.replace(
      "This is a useful project description that explains what the project does.",
      ""
    ),
    assessReadme,
    8
  );
});

test("README without installation instructions loses installation points", () => {
  testFile(
    "README.md",
    completeReadme.replace(/## Installation[\s\S]*?## Usage/, "## Usage"),
    assessReadme,
    8
  );
});

test("README without usage instructions loses usage points", () => {
  testFile(
    "README.md",
    completeReadme.replace(/## Usage[\s\S]*?## Features/, "## Features"),
    assessReadme,
    8
  );
});

test("README without additional documentation loses additional documentation points", () => {
  testFile(
    "README.md",
    completeReadme.replace(
      /## Features[\s\S]*?## Contributing/,
      "## Contributing"
    ),
    assessReadme,
    8
  );
});

// CONTRIBUTING tests

test("empty contributing guide receives zero points", () => {
  testFile("CONTRIBUTING.md", "", assessContributing, 0);
});

test("complete contributing guide receives ten points", () => {
  testFile(
    "CONTRIBUTING.md",
    completeContributing,
    assessContributing,
    10
  );
});

// SECURITY tests

test("empty security policy receives zero points", () => {
  testFile("SECURITY.md", "", assessSecurity, 0);
});

test("complete security policy receives ten points", () => {
  testFile(
    "SECURITY.md",
    completeSecurity,
    assessSecurity,
    10
  );
});

// CODE OF CONDUCT tests

test("empty code of conduct receives zero points", () => {
  testFile("CODE_OF_CONDUCT.md", "", assessCodeOfConduct, 0);
});

test("complete code of conduct receives ten points", () => {
  testFile(
    "CODE_OF_CONDUCT.md",
    completeCodeOfConduct,
    assessCodeOfConduct,
    10
  );
});

// PULL REQUEST TEMPLATE tests

test("empty pull request template receives zero points", () => {
  testFile(
    "PULL_REQUEST_TEMPLATE.md",
    "",
    assessPullRequestTemplate,
    0
  );
});

test("complete pull request template receives ten points", () => {
  testFile(
    "PULL_REQUEST_TEMPLATE.md",
    completePullRequest,
    assessPullRequestTemplate,
    10
  );
});

test("pull request template without related issue loses two points", () => {
  testFile(
    "PULL_REQUEST_TEMPLATE.md",
    completePullRequest.replace(
      /## Related Issue[\s\S]*?## Testing/,
      "## Testing"
    ),
    assessPullRequestTemplate,
    8
  );
});

test("pull request template without checklist loses four points", () => {
  testFile(
    "PULL_REQUEST_TEMPLATE.md",
    completePullRequest.replace(
      /## Checklist[\s\S]*/,
      ""
    ),
    assessPullRequestTemplate,
    6
  );
});

// LICENSE tests

test("empty license receives zero points", () => {
  testFile("LICENSE", "", assessLicense, 0);
});

test("complete MIT license receives ten points", () => {
  testFile("LICENSE", completeLicense, assessLicense, 10);
});

test("license name alone receives partial points", () => {
  testFile("LICENSE", "MIT License", assessLicense, 4);
});

test("license without copyright information loses two points", () => {
  testFile(
    "LICENSE",
    completeLicense.replace("Copyright (c) 2027 Repo Readiness", ""),
    assessLicense,
    8
  );
});

test("license without permission grant loses two points", () => {
  testFile(
    "LICENSE",
    completeLicense.replace("Permission is hereby granted", "Permission"),
    assessLicense,
    8
  );
});

test("complete Apache license receives ten points", () => {
  testFile(
    "LICENSE",
    `Apache License, Version 2.0
Copyright (c) 2027 Repo Readiness

Licensed under the Apache License, Version 2.0.
Subject to the terms and conditions of this license.
`,
    assessLicense,
    10
  );
});

test("complete BSD license receives ten points", () => {
  testFile(
    "LICENSE",
    `BSD 3-Clause License
Copyright (c) 2027 Repo Readiness

Redistribution and use in source and binary forms are permitted.
Provided that the following conditions are met.
This software is provided without warranty.
`,
    assessLicense,
    10
  );
});

test("complete ISC license receives ten points", () => {
  testFile(
    "LICENSE",
    `ISC License
Copyright (c) 2027 Repo Readiness

Permission to use, copy, modify, and distribute this software is hereby granted.
This software is provided without warranty.
`,
    assessLicense,
    10
  );
});

test("complete GPL license receives ten points", () => {
  testFile(
    "LICENSE",
    `GNU GENERAL PUBLIC LICENSE
Copyright (c) 2027 Repo Readiness

This program is free software; you can redistribute it and/or modify it.
You must comply with the following conditions.
This software is provided without warranty.
`,
    assessLicense,
    10
  );
});
// ISSUE TEMPLATE SCORING tests

test("empty issue template directory receives zero points", () => {
  testIssueTemplates({}, 0);
});

test("basic issue template receives partial points", () => {
  testIssueTemplates(
    {
      "bug_report.md": `# Bug Report
Describe the bug.
Add additional details.
`,
    },
    6
  );
});

test("complete Markdown issue template receives ten points", () => {
  testIssueTemplates(
    {
      "bug_report.md": `---
name: Bug report
about: Report a bug
---

# Bug Report

## Description
Describe the bug.

## Steps to reproduce
Explain the steps.

## Expected behavior
Describe expected behavior.

## Environment
Provide version number.
`,
    },
    10
  );
});

test("complete YAML issue template receives ten points", () => {
  testIssueTemplates(
    {
      "bug_report.yml": `name: Bug report
description: Report a bug
title: "[Bug]: "
labels: bug
body:
  - type: textarea
    attributes:
      label: Description
      description: Describe the bug
    validations:
      required: true
  - type: textarea
    attributes:
      label: Steps to reproduce
      description: Explain the steps
`,
    },
    10
  );
});

test("issue template discovery ignores config files", () => {
  testIssueTemplates(
    {
      "config.yml": `name: Bug report
description: Report a bug
label: bug
`,
    },
    0
  );
});
// PROJECT SCORING tests

test("CI is applicable to Python projects", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    fs.mkdirSync(".github/ISSUE_TEMPLATE", { recursive: true });

    fs.writeFileSync(
      ".github/ISSUE_TEMPLATE/bug_report.md",
      `---
name: Bug report
about: Report a problem
title: ''
labels: bug
assignees: ''
---

## Description
Describe the bug.

## Steps to reproduce
1. Step one

## Expected behavior
Describe expected behavior.
`
    );

    fs.writeFileSync("README.md", completeReadme);
    fs.writeFileSync("LICENSE", completeLicense);
    fs.writeFileSync("CONTRIBUTING.md", completeContributing);
    fs.writeFileSync("CODE_OF_CONDUCT.md", completeCodeOfConduct);
    fs.writeFileSync("SECURITY.md", completeSecurity);
    fs.writeFileSync(".github/PULL_REQUEST_TEMPLATE.md", completePullRequest);
    fs.writeFileSync(".gitignore", "node_modules/\n");

    const { results } = runChecks({ primary: "python" });

    const ci = results.find((result) => result.check.id === "ci");

    assert.strictEqual(ci.notApplicable, undefined);
    assert.strictEqual(ci.possiblePoints, 10);
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// GITIGNORE tests

test("empty gitignore receives zero points", () => {
  testFile(".gitignore", "", assessGitignore, 0);
});

test("gitignore with only one pattern receives partial points", () => {
  testFile(".gitignore", "node_modules/", assessGitignore, 3);
});

test("complete Node.js gitignore receives ten points", () => {
  testFile(
    ".gitignore",
    `
# Dependencies
node_modules/

# Build
dist/
build/

# Environment
.env
.env.*

# Operating systems
.DS_Store
Thumbs.db

# Editors
.vscode/
.idea/
`,
    assessGitignore,
    10
  );
});

test("Python gitignore receives project-specific points", () => {
  testFile(
    ".gitignore",
    `
__pycache__/
*.py[cod]
.venv/
.pytest_cache/
dist/
build/
.env
.DS_Store
.vscode/
`,
    assessGitignore,
    10
  );
});

test("PHP gitignore recognizes vendor dependencies", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    fs.writeFileSync(".gitignore", `
vendor/
build/
.env
.DS_Store
.idea/
`);

    assert.strictEqual(
      assessGitignore(".gitignore", { primary: "php" }),
      10
    );
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("gitignore without environment exclusions loses two points", () => {
  testFile(
    ".gitignore",
    `
node_modules/
dist/
build/
.DS_Store
.vscode/
`,
    assessGitignore,
    8
  );
});

test("gitignore without editor and operating system exclusions loses one point", () => {
  testFile(
    ".gitignore",
    `
node_modules/
dist/
build/
.env
`,
    assessGitignore,
    9
  );
});

test("gitignore without project-specific exclusions loses three points", () => {
  testFile(
    ".gitignore",
    `
dist/
build/
.env
.DS_Store
.vscode/
`,
    assessGitignore,
    7
  );
});

// CI QUALITY SCORING tests

const completeNodeCI = `
name: CI

on:
  push:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - run: npm ci
      - run: npm test
      - run: npm run build
`;

const nodeProject = {
  "package.json": JSON.stringify({
    scripts: {
      test: "node --test",
      build: "tsc",
    },
  }),
};

test("empty CI workflow directory receives zero points", () => {
  testCI(nodeProject, null, 0);
});

test("CI workflow without language setup receives partial points", () => {
  testCI(
    nodeProject,
    `
name: CI
on:
  push:
  pull_request:
jobs:
  test:
    steps:
      - run: npm ci
      - run: npm test
      - run: npm run build
`,
    8
  );
});

test("complete Node.js CI workflow receives ten points", () => {
  testCI(nodeProject, completeNodeCI, 10);
});

test("CI workflow without dependency installation loses two points", () => {
  testCI(
    nodeProject,
    completeNodeCI.replace("      - run: npm ci\n", ""),
    8
  );
});

test("CI workflow without tests loses two points when project has a test script", () => {
  testCI(
    nodeProject,
    completeNodeCI.replace("      - run: npm test\n", ""),
    8
  );
});

test("CI workflow without build loses two points when project has a build script", () => {
  testCI(
    nodeProject,
    completeNodeCI.replace("      - run: npm run build\n", ""),
    8
  );
});

// RUN CHECKS SCORING tests

test("web projects exclude CI from the total score", () => {
  testRunChecks(
    { primary: "web" },
    {},
    ({ results }) => {
      const ci = results.find((result) => result.check.id === "ci");

      assert.strictEqual(ci.notApplicable, true);
      assert.strictEqual(ci.possiblePoints, 0);
    }
  );
});

test("Python projects include CI in the total score", () => {
  testRunChecks(
    { primary: "python" },
    {},
    ({ results }) => {
      const ci = results.find((result) => result.check.id === "ci");

      assert.strictEqual(ci.notApplicable, undefined);
      assert.strictEqual(ci.possiblePoints, 10);
    }
  );
});

test("missing applicable files receive zero points", () => {
  testRunChecks(
    { primary: "javascript" },
    {},
    ({ results }) => {
      for (const result of results) {
        if (!result.notApplicable) {
          assert.strictEqual(result.earnedPoints, 0);
          assert.strictEqual(result.passed, false);
        }
      }
    }
  );
});

test("not applicable checks do not reduce the score", () => {
  testRunChecks(
    { primary: "web" },
    {},
    ({ score, results }) => {
      const applicable = results.filter(
        (result) => !result.notApplicable
      );

      assert.strictEqual(
        score,
        Math.round(
          applicable.reduce((sum, result) => sum + result.earnedPoints, 0) /
          applicable.reduce((sum, result) => sum + result.possiblePoints, 0) *
          100
        )
      );
    }
  );
});
test("Rust CI does not require tests when src has no test modules", () => {
  testRustCI(
    { "src/main.rs": "fn main() {}" },
    `
name: CI
on: [push]
jobs:
  test:
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - run: cargo build
    `,
    10
  );
});

test("Rust CI requires tests when inline test modules exist", () => {
  testRustCI(
    {
      "src/lib.rs": `
#[cfg(test)]
mod tests {
    #[test]
    fn example() {}
}
      `,
    },
    `
name: CI
on: [push]
jobs:
  test:
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - run: cargo build
    `,
    8
  );
});