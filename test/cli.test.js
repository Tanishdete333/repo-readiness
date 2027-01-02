
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const cliPath = path.join(__dirname, "../bin/index.js");

function runCLI(files, args = ["check"]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "repo-readiness-"));

  try {
    for (const [filename, content] of Object.entries(files)) {
      const fullPath = path.join(dir, filename);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content);
    }

    return spawnSync(process.execPath, [cliPath, ...args], {
      cwd: dir,
      encoding: "utf8",
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const completeFiles = {
  "index.html": "<h1>Hello</h1>",

  "README.md": `# Demo Project

This is a useful project description that explains what the project does.

## Installation
Run npm install to install dependencies.

## Usage
Run npm start to launch the project.

## Features
Supports multiple useful features.

## Contributing
Contributions are welcome.
`,

  "LICENSE": `MIT License

Copyright (c) 2027

Permission is hereby granted, free of charge, to any person obtaining a copy of this software.

The above copyright notice and this permission notice shall be included in all copies.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
`,

  "CONTRIBUTING.md": `# Contributing

## Setup
Fork and clone the repository.
Install dependencies using npm install.

## Contribution workflow
Create a branch, make changes, commit them and open a pull request.

## Testing
Run the tests using npm test.

## Pull requests
Describe your changes clearly and explain what you have tested.
`,

  "SECURITY.md": `# Security Policy

## Reporting a Vulnerability
Please report security vulnerabilities privately through the repository's Security tab.
Include a description, impact, and steps to reproduce.

## Response
We will acknowledge your report and respond with updates about resolution.
`,

  "CODE_OF_CONDUCT.md": `# Code of Conduct

## Our Standards
We expect respectful behaviour from all community members.

## Unacceptable Behaviour
Harassment, discrimination, and abusive behaviour are not acceptable.

## Reporting
Please report any incident or violation to the project maintainers.

## Enforcement
Maintainers may issue warnings or temporary bans for violations.
`,

  ".github/PULL_REQUEST_TEMPLATE.md": `## Description

Describe the changes made in this pull request.

## Related Issue

Closes #

## Testing

Describe how you tested these changes.

## Checklist

- [ ] I have tested my changes.
- [ ] I have updated the documentation if needed.
- [ ] My changes follow the project's contribution guidelines.
`,

  ".github/ISSUE_TEMPLATE/bug_report.yml": `name: Bug report
description: Report a bug
body:
  - type: textarea
    attributes:
      label: Description
      description: Describe the issue and steps to reproduce
`,

  ".gitignore": `node_modules/
dist/
.env
.DS_Store
.vscode/
`,
};

test("check --json returns structured results", () => {
  const result = runCLI(
    { "index.html": "<h1>Hello</h1>" },
    ["check", "--json"]
  );

  const output = JSON.parse(result.stdout);

  assert.equal(output.project.primary, "web");
  assert.equal(typeof output.score, "number");
  assert.equal(output.checks.length, 9);
  assert.equal(output.passed, output.score >= 70);
});

test("web projects mark CI as not applicable", () => {
  const result = runCLI(
    { "index.html": "<h1>Hello</h1>" },
    ["check", "--json"]
  );

  const output = JSON.parse(result.stdout);
  const ci = output.checks.find((check) => check.id === "ci");

  assert.equal(ci.notApplicable, true);
  assert.equal(ci.status, "not-applicable");
  assert.equal(ci.possiblePoints, 0);
});

test("low scores return exit code 1", () => {
  const result = runCLI(
    { "index.html": "<h1>Hello</h1>" },
    ["check"]
  );

  assert.equal(result.status, 1);
});

test("complete repository scores at least 70 and returns exit code 0", () => {
  const result = runCLI(completeFiles, ["check", "--json"]);
  const output = JSON.parse(result.stdout);

  assert.ok(output.score >= 70, `Actual score: ${output.score}`);
  assert.equal(result.status, 0);
});

test("human-readable output identifies inapplicable checks", () => {
  const result = runCLI(
    { "index.html": "<h1>Hello</h1>" },
    ["check"]
  );

  assert.match(result.stdout, /N\/A/);
});
test("init does not generate a duplicate LICENSE when LICENSE.txt exists", () => {
  const result = runCLI(
    { "index.html": "<h1>Hello</h1>", "LICENSE.txt": "MIT License" },
    ["init", "--dry-run"]
  );

  assert.match(result.stdout, /skipped LICENSE \(already exists\)/);
  assert.doesNotMatch(result.stdout, /would create LICENSE/);
  assert.equal(result.status, 0);
});