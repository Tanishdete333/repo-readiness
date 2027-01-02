#!/usr/bin/env node

const { fileExists } = require("../src/fileExists");
const { detectProject } = require("../src/detectProject");
const { runChecks } = require("../src/score");
const { readPackage } = require("../src/readPackage");
const { writeFile } = require("../src/writeFile");
const { readmeWarnings } = require("../src/readmeWarnings");
const {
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
} = require("../src/templates");
const { gitignoreWarnings } = require("../src/gitignoreWarnings");

const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const RESET = "\x1b[0m";
const MIN_SCORE = 70;

const HELP = `repo-readiness: check how ready your repo is for contributors

Usage:
  repo-readiness check [--json]
  repo-readiness init [--dry-run]

Commands:
  check     Score your repo and list what is missing
  init      Create missing files tailored to the detected project type

Options:
  --json      (check) print the result as JSON
  --dry-run   (init) show what would be created without writing files
  --help      show this message
`;

const args = process.argv.slice(2);
const command = args[0];

if (!command || command === "help" || args.includes("--help")) {
  console.log(HELP);
} else if (command === "check") {
  const asJson = args.includes("--json");
  const project = detectProject();
  const { score, results } = runChecks(project);
    const earnedPoints = results.reduce(
    (sum, result) => sum + result.earnedPoints,
    0
  );

  const applicablePoints = results.reduce(
    (sum, result) => sum + result.possiblePoints,
    0
  );

  const warnings = [...readmeWarnings(), ...gitignoreWarnings()];

  if (asJson) {
    const output = {
      score,
      project,
      passed: score >= MIN_SCORE,
      checks: results.map((result) => ({
        id: result.check.id,
        name: result.check.name,
        passed: result.passed,
        notApplicable: result.notApplicable || false,
        status: result.notApplicable
          ? "not-applicable"
          : result.passed
            ? "passed"
            : "incomplete",
        earnedPoints: result.earnedPoints,
        possiblePoints: result.possiblePoints,
      })),
      warnings,
    };

    console.log(JSON.stringify(output, null, 2));
  } else {
    console.log("Project type:", project.primary);

    if (project.frameworks.length > 0) {
      console.log("Frameworks:", project.frameworks.join(", "));
    }

    console.log("");

    for (const result of results) {
      const { earnedPoints, possiblePoints, check } = result;

      if (result.notApplicable) {
        console.log(
          YELLOW + "–" + RESET,
          check.name.padEnd(24),
          "N/A (not applicable to this project)"
        );
        continue;
      }

      let color = RED;
      let symbol = "✗";

      if (earnedPoints === possiblePoints) {
        color = GREEN;
        symbol = "✓";
      } else if (earnedPoints > 0) {
        color = YELLOW;
        symbol = "~";
      }

      console.log(
        color + symbol + RESET,
        check.name.padEnd(24),
        `${earnedPoints}/${possiblePoints}`
      );

      if (earnedPoints < possiblePoints) {
        console.log("  -", check.fix);
      }
    }

    console.log(`Points: ${earnedPoints}/${applicablePoints} applicable points`);
    console.log(`Score: ${score}/100`);

    for (const warning of warnings) {
      console.log(YELLOW + "!" + RESET, warning);
    }
  }

  if (score < MIN_SCORE) {
    process.exit(1);
  }
} else if (command === "init") {
  const pkg = readPackage();
  const project = detectProject();

  const dryRun = args.includes("--dry-run");
  const before = runChecks(project).score;

  const files = [
    { path: "CONTRIBUTING.md", content: contributing(pkg, project) },
    { path: "SECURITY.md", content: security(pkg, project) },
    { path: ".gitignore", content: gitignore(pkg, project) },
    {
      path: ".github/PULL_REQUEST_TEMPLATE.md",
      content: pullRequestTemplate(),
    },
    { path: "README.md", content: readme(pkg, project) },
    {
      path: "LICENSE",
      existingFiles: ["LICENSE", "LICENSE.md", "LICENSE.txt"],
      content: license(pkg),
    },
    { path: "CODE_OF_CONDUCT.md", content: codeOfConduct(pkg) },
    {
      path: ".github/ISSUE_TEMPLATE/bug_report.yml",
      content: bugReport(),
    },
    {
      path: ".github/ISSUE_TEMPLATE/feature_request.yml",
      content: featureRequest(),
    },
    { path: ".github/workflows/ci.yml", content: ci(pkg, project) },
  ];

  for (const file of files) {
    if (file.content === null) {
      console.log("skipped", file.path, "(not applicable)");
    } else if ((file.existingFiles || [file.path]).some(fileExists)) {
      console.log("skipped", file.path, "(already exists)");
    } else if (dryRun) {
      console.log("would create", file.path);
    } else {
      writeFile(file.path, file.content);
      console.log("created", file.path);
    }
  }

  if (!dryRun) {
    const after = runChecks(project).score;
    console.log("\nScore:", before, "->", after);
  }
} else {
  console.log("Unknown command. Try: repo-readiness --help");
  process.exit(1);
}
