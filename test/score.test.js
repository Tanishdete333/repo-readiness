
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const {
  runChecks,
  assessReadme,
  assessContributing,
  assessSecurity,
  assessCodeOfConduct,
  assessPullRequestTemplate,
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

// PROJECT SCORING tests

test("CI is not applicable to Python projects and does not reduce their score", () => {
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
    fs.writeFileSync("LICENSE", "MIT License");
    fs.writeFileSync("CONTRIBUTING.md", completeContributing);
    fs.writeFileSync("CODE_OF_CONDUCT.md", completeCodeOfConduct);
    fs.writeFileSync("SECURITY.md", completeSecurity);
    fs.writeFileSync(
      ".github/PULL_REQUEST_TEMPLATE.md",
      completePullRequest
    );
    fs.writeFileSync(".gitignore", "node_modules/\n");

    const { score, results } = runChecks({ primary: "python" });

    const ci = results.find((result) => result.check.id === "ci");

    assert.strictEqual(ci.notApplicable, true);
    assert.strictEqual(ci.possiblePoints, 0);
    assert.strictEqual(score, 100);
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
