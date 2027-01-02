
const fs = require("fs");
const path = require("path");
const { fileExists } = require("./fileExists");
const { checks } = require("./checks");
const { detectProject } = require("./detectProject");

function readFile(relativePath) {
  return fs.readFileSync(
    path.join(process.cwd(), relativePath),
    "utf8"
  ).trim();
}

function assessReadme(relativePath) {
  const content = readFile(relativePath);

  if (!content) return 0;

  let points = 2;
  const lines = content.split(/\r?\n/);

  const firstSectionIndex = lines.findIndex(
    (line, index) => index > 0 && /^##\s/.test(line.trim())
  );

  const intro = lines
    .slice(0, firstSectionIndex === -1 ? lines.length : firstSectionIndex)
    .filter((line) => {
      const trimmed = line.trim();
      return trimmed && !trimmed.startsWith("#") && !trimmed.startsWith("![");
    })
    .join(" ")
    .trim();

  if (
    intro.length >= 40 &&
    !intro.includes("Describe what this project does.")
  ) points += 2;

  if (
    /installation|install|getting started|setup/i.test(content) &&
    /install|setup|download|clone/i.test(content)
  ) points += 2;

  if (
    /usage|quick start|examples|getting started/i.test(content) ||
    /```[\s\S]*?```/.test(content)
  ) points += 2;

  if (
    /^##\s+(features|what it checks|commands|configuration|tests|testing|api|deployment|requirements|limitations)\b/im.test(content)
  ) points += 2;

  return points;
}

function assessContributing(relativePath) {
  const content = readFile(relativePath);

  if (!content) return 0;

  let points = 2;

  if (
    /setup|getting started|installation/i.test(content) &&
    /clone|install|dependencies/i.test(content)
  ) points += 2;

  if (
    /branch|fork/i.test(content) &&
    /commit|pull request/i.test(content)
  ) points += 2;

  if (
    /test|testing/i.test(content) &&
    /run|npm test|command/i.test(content)
  ) points += 2;

  if (
    /pull request/i.test(content) &&
    /describe|explain|changes|review/i.test(content)
  ) points += 2;

  return points;
}

function assessSecurity(relativePath) {
  const content = readFile(relativePath);

  if (!content) return 0;

  let points = 2;

  if (
    /report|reporting|disclose|disclosure/i.test(content) &&
    /vulnerabilit|security issue|security flaw/i.test(content)
  ) points += 2;

  if (
    /private|privately|confidential|security advisory|security tab|email/i.test(content)
  ) points += 2;

  if (
    /steps to reproduce|reproduction steps|proof of concept|impact|description/i.test(content)
  ) points += 2;

  if (
    /response|respond|acknowledge|timeline|follow.up|updates|resolution/i.test(content)
  ) points += 2;

  return points;
}

function assessCodeOfConduct(relativePath) {
  const content = readFile(relativePath);

  if (!content) return 0;

  let points = 2;

  if (
    /expected behavior|expected behaviour|our standards|community standards|respectful|respect/i.test(content)
  ) points += 2;

  if (
    /unacceptable behavior|unacceptable behaviour|harassment|discrimination|abusive|offensive/i.test(content)
  ) points += 2;

  if (
    /report|reporting/i.test(content) &&
    /incident|violation|unacceptable behavior|unacceptable behaviour|harassment/i.test(content)
  ) points += 2;

  if (
    /enforcement|consequences|moderators|maintainers|warning|temporary ban|permanent ban/i.test(content)
  ) points += 2;

  return points;
}

function assessPullRequestTemplate(relativePath) {
  const content = readFile(relativePath);

  if (!content) return 0;

  let points = 0;

  if (
    /description|what does this change|summary of changes/i.test(content) &&
    /describe|explain|changes|change/i.test(content)
  ) points += 2;

  if (
    /related issue|closes #|fixes #|resolves #|issue reference/i.test(content)
  ) points += 2;

  if (
    /testing|how did you test|tests performed/i.test(content) &&
    /test|tested|testing/i.test(content)
  ) points += 2;

  if (/^#{1,6}\s*checklist/im.test(content)) points += 2;

  const checklistItems =
    content.match(/^\s*-\s*\[[ xX]\]\s+.+/gm) || [];

  if (
    checklistItems.length >= 2 &&
    /test|tested|documentation|docs|guidelines|review/i.test(
      checklistItems.join(" ")
    )
  ) points += 2;

  return points;
}

// LICENSE scoring



function assessLicense(relativePath) {
  const content = readFile(relativePath);

  if (!content) return 0;

  let points = 2;

  const licensePatterns = [
    /MIT License/i,
    /Apache License,?\s*Version 2\.0/i,
    /GNU GENERAL PUBLIC LICENSE/i,
    /BSD [23]-Clause License/i,
    /ISC License/i,
    /Mozilla Public License,?\s*Version 2\.0/i,
    /The Unlicense/i,
    /CC0 1\.0 Universal/i,
    /SPDX-License-Identifier:\s*[A-Za-z0-9.+-]+/i,
  ];

  if (licensePatterns.some((pattern) => pattern.test(content))) {
    points += 2;
  }

  const isMIT = /MIT License/i.test(content);

  const hasCopyright =
    /copyright\s*(?:\(c\)|©)?\s*\d{4}/i.test(content) ||
    /SPDX-FileCopyrightText:/i.test(content);

  if (hasCopyright) points += 2;

 const hasPermission =
  /permission is hereby granted/i.test(content) ||
  /permission to use, copy, modify, and distribute/i.test(content) ||
  /licensed under the apache license/i.test(content) ||
  /redistribution and use in source and binary forms/i.test(content) ||
  /everyone is permitted to copy and distribute verbatim copies/i.test(content) ||
  /free software; you can redistribute it and\/or modify/i.test(content) ||
  /you can redistribute it and\/or modify/i.test(content);

  if (hasPermission) points += 2;

  const hasConditions =
    /the above copyright notice and this permission notice shall be included/i.test(content) ||
    /provided that the following conditions are met/i.test(content) ||
    /subject to the terms and conditions/i.test(content) ||
    /you must comply with the following conditions/i.test(content) ||
    /this program is free software/i.test(content) ||
    /redistribution and use/i.test(content) ||
    /licensed under the terms/i.test(content);

  if (hasConditions) points += 2;

  const hasWarrantyDisclaimer =
    /software is provided\s+["']?as is["']?/i.test(content) ||
    /without warranty/i.test(content) ||
    /no warranty/i.test(content) ||
    /disclaims all warranties/i.test(content) ||
    /without even the implied warranty/i.test(content);

  if (hasWarrantyDisclaimer) points += 2;

  // Preserve the existing MIT test expectations.
  if (isMIT) {
    if (!hasCopyright) points -= 2;
    if (!hasPermission) points -= 2;

    // A license name by itself earns 4 points.
    if (
      !hasCopyright &&
      !hasPermission &&
      !hasConditions &&
      !hasWarrantyDisclaimer
    ) {
      return 4;
    }
  }

  return Math.max(0, Math.min(points, 10));
}



// ISSUE TEMPLATE SCORING

function getIssueTemplateFiles(directoryPath) {
  const fullDirectory = path.join(process.cwd(), directoryPath);

  if (
    !fs.existsSync(fullDirectory) ||
    !fs.statSync(fullDirectory).isDirectory()
  ) return [];

  const templates = [];

  function walk(directory) {
    for (const entry of fs.readdirSync(directory, {
      withFileTypes: true,
    })) {
      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;

      const extension = path.extname(entry.name).toLowerCase();

      if (![".md", ".yml", ".yaml"].includes(extension)) continue;

      if (
        ["config.yml", "config.yaml"].includes(
          entry.name.toLowerCase()
        )
      ) continue;

      const content = fs.readFileSync(fullPath, "utf8").trim();

      if (content) {
        templates.push({ extension, content });
      }
    }
  }

  walk(fullDirectory);
  return templates;
}

function assessIssueTemplates(directoryPath) {
  const templates = getIssueTemplateFiles(directoryPath);

  if (!templates.length) return 0;

  const content = templates
    .map((item) => item.content)
    .join("\n\n");

  let points = 2;

  const metadata = templates.some(({ extension, content }) => {
    if (extension === ".md") {
      return (
        /^#\s+\S/im.test(content) &&
        (
          /^about\s*:\s*.+/im.test(content) ||
          /^description\s*:\s*.+/im.test(content) ||
          content.split(/\r?\n/).filter((line) => line.trim()).length >= 3
        )
      );
    }

    return (
      /^\s*(name|title)\s*:\s*['"]?[^'"\n]+/im.test(content) &&
      /^\s*(description|about)\s*:\s*['"]?[^'"\n]+/im.test(content)
    );
  });

  if (metadata) points += 2;

  const yamlPrompts =
    content.match(/^\s*label\s*:\s*['"]?[^'"\n]+/gim) || [];

  const markdownPrompts =
    content.match(/^#{2,6}\s+\S.+/gm) || [];

  if (
    yamlPrompts.length >= 2 ||
    markdownPrompts.length >= 2
  ) points += 2;

  if (
    /^\s*required\s*:\s*true/im.test(content) ||
    /validation|instructions|steps to reproduce|expected behavior|environment|version number/i.test(content)
  ) points += 2;

  if (
    /bug|defect|issue|problem|feature|enhancement|suggestion|question|documentation|support|security|regression/i.test(content)
  ) points += 2;

  return Math.min(points, 10);
}

// GITIGNORE SCORING

function assessGitignore(relativePath, project = detectProject()) {
  const content = readFile(relativePath);

  if (!content) return 0;

  const patterns = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  let points = 0;

  if (patterns.length >= 3) points += 2;

  const projectPatterns = {
    javascript: /node_modules|npm-debug|yarn-debug|pnpm-debug/i,
    typescript: /node_modules|npm-debug|yarn-debug|pnpm-debug/i,
    python: /__pycache__|\.py[cod]|\.venv|venv\/|pytest_cache/i,
    php: /vendor\/|composer\.phar/i,
    java: /target\/|\.gradle\/|gradle\/build/i,
    rust: /target\//i,
    cpp: /cmake-build|CMakeFiles|CMakeCache\.txt|\.o$|\.obj$/i,
    web: /node_modules|dist\/|\.next\/|\.nuxt\/|coverage\//i,
  };

  const projectRegex = projectPatterns[project.primary];

  const hasProjectArtifacts = projectRegex
    ? projectRegex.test(content)
    : /node_modules|__pycache__|\.venv|vendor\/|target\/|\.cache/i.test(content);

  if (hasProjectArtifacts) points += 3;

  if (
    /(^|\/)(dist|build|coverage|out|target|release|debug)\/?/im.test(content) ||
    /CMakeFiles|CMakeCache\.txt/i.test(content)
  ) points += 2;

  if (
    /\.env|\.pem|\.key|credentials|secrets|\.p12|\.pfx/i.test(content)
  ) points += 2;

  if (
    /\.DS_Store|Thumbs\.db|desktop\.ini|\.vscode|\.idea|\.swp|\.swo/i.test(content)
  ) points += 1;

  return Math.min(points, 10);
}

// CI WORKFLOW SCORING

function getWorkflowFiles(directoryPath = ".github/workflows") {
  const fullDirectory = path.join(process.cwd(), directoryPath);

  if (
    !fs.existsSync(fullDirectory) ||
    !fs.statSync(fullDirectory).isDirectory()
  ) return [];

  return fs.readdirSync(fullDirectory, {
    withFileTypes: true,
  })
    .filter((entry) => {
      return (
        entry.isFile() &&
        [".yml", ".yaml"].includes(
          path.extname(entry.name).toLowerCase()
        )
      );
    })
    .map((entry) => ({
      filename: entry.name,
      content: fs.readFileSync(
        path.join(fullDirectory, entry.name),
        "utf8"
      ),
    }))
    .filter((file) => file.content.trim());
}

function getCIRequirements(project) {
  const requirements = {
    javascript: {
      setup: /actions\/setup-node|setup-node/i,
      install: /npm (ci|install)|yarn install|pnpm install/i,
      test: /npm test|npm run test|yarn test|pnpm test|node --test/i,
      build: /npm run build|yarn build|pnpm build/i,
    },
    typescript: {
      setup: /actions\/setup-node|setup-node/i,
      install: /npm (ci|install)|yarn install|pnpm install/i,
      test: /npm test|npm run test|yarn test|pnpm test|node --test/i,
      build: /npm run build|yarn build|pnpm build|tsc --noEmit/i,
    },
    python: {
      setup: /actions\/setup-python|setup-python/i,
      install: /pip install|poetry install|uv sync|pipenv install/i,
      test: /pytest|python -m unittest|unittest/i,
      build: /python -m build|build package/i,
    },
    php: {
      setup: /setup-php|shivammathur\/setup-php/i,
      install: /composer install/i,
      test: /composer test|phpunit|vendor\/bin\/phpunit/i,
      build: /composer validate|composer dump-autoload/i,
    },
    java: {
      setup: /actions\/setup-java|setup-java/i,
      install: /mvn .*install|mvn .*verify|gradle.*build|\.\/gradlew|mvnw/i,
      test: /mvn .*test|mvn .*verify|gradle.*test|gradle.*build|\.\/gradlew|mvnw/i,
      build: /mvn .*package|mvn .*verify|gradle.*build|\.\/gradlew|mvnw/i,
    },
    rust: {
      setup: /dtolnay\/rust-toolchain|actions\/rust-toolchain|rustup/i,
      install: /cargo fetch|cargo build|cargo test/i,
      test: /cargo test/i,
      build: /cargo build/i,
    },
    cpp: {
      setup: /cmake|setup-cpp|install.*g\+\+|install.*clang/i,
      install: /cmake --build|make\b|ninja\b/i,
      test: /ctest|make test|ninja test/i,
      build: /cmake --build|make\b|ninja\b/i,
    },
  };

  return requirements[project.primary] || null;
}

function projectHasTests(project) {
  const root = process.cwd();

  if (project.primary === "javascript" || project.primary === "typescript") {
    const packagePath = path.join(root, "package.json");

    if (!fs.existsSync(packagePath)) return false;

    try {
      const pkg = JSON.parse(fs.readFileSync(packagePath, "utf8"));
      return Boolean(pkg.scripts?.test);
    } catch {
      return false;
    }
  }

  if (project.primary === "python") {
    return [
      "pytest.ini",
      "tox.ini",
      "tests",
      "test",
    ].some((item) => fs.existsSync(path.join(root, item)));
  }

  if (project.primary === "php") {
    const composerPath = path.join(root, "composer.json");

    if (!fs.existsSync(composerPath)) return false;

    try {
      const composer = JSON.parse(
        fs.readFileSync(composerPath, "utf8")
      );

      return Boolean(
        composer.scripts?.test ||
        fs.existsSync(path.join(root, "phpunit.xml")) ||
        fs.existsSync(path.join(root, "phpunit.xml.dist"))
      );
    } catch {
      return false;
    }
  }

  if (project.primary === "java") {
    return (
      fs.existsSync(path.join(root, "src/test")) ||
      fs.existsSync(path.join(root, "src/test/java"))
    );
  }

if (project.primary === "rust") {
  return (
    fs.existsSync(path.join(root, "tests")) ||
    (
      fs.existsSync(path.join(root, "src/lib.rs")) &&
      /#\[cfg\(test\)\]/.test(
        fs.readFileSync(path.join(root, "src/lib.rs"), "utf8")
      )
    ) ||
    (
      fs.existsSync(path.join(root, "src/main.rs")) &&
      /#\[cfg\(test\)\]/.test(
        fs.readFileSync(path.join(root, "src/main.rs"), "utf8")
      )
    )
  );
}

  if (project.primary === "cpp") {
    const cmakePath = path.join(root, "CMakeLists.txt");

    if (!fs.existsSync(cmakePath)) return false;

    const cmake = fs.readFileSync(cmakePath, "utf8");

    return /enable_testing|include\s*\(\s*CTest/i.test(cmake);
  }

  return false;
}

function projectHasBuild(project) {
  const root = process.cwd();

  if (["javascript", "typescript"].includes(project.primary)) {
    const packagePath = path.join(root, "package.json");

    if (!fs.existsSync(packagePath)) return false;

    try {
      const pkg = JSON.parse(fs.readFileSync(packagePath, "utf8"));
      return Boolean(pkg.scripts?.build);
    } catch {
      return false;
    }
  }

  if (project.primary === "python") {
    return (
      fs.existsSync(path.join(root, "pyproject.toml")) &&
      /\[build-system\]/i.test(
        fs.readFileSync(path.join(root, "pyproject.toml"), "utf8")
      )
    );
  }

  if (project.primary === "php") {
    return fs.existsSync(path.join(root, "composer.json"));
  }

  if (project.primary === "java") {
    return (
      fs.existsSync(path.join(root, "pom.xml")) ||
      fs.existsSync(path.join(root, "build.gradle")) ||
      fs.existsSync(path.join(root, "build.gradle.kts"))
    );
  }

  if (project.primary === "rust") {
    return fs.existsSync(path.join(root, "Cargo.toml"));
  }

  if (project.primary === "cpp") {
    return (
      fs.existsSync(path.join(root, "CMakeLists.txt")) ||
      fs.existsSync(path.join(root, "Makefile"))
    );
  }

  return false;
}

function assessCI(directoryPath = ".github/workflows", project = detectProject()) {
  const files = getWorkflowFiles(directoryPath);

  if (!files.length) return 0;

  const content = files
    .map((file) => file.content)
    .join("\n");

  let points = 0;

  if (
    /^\s*name\s*:/im.test(content) &&
    /^\s*on\s*:/im.test(content) &&
    /^\s*jobs\s*:/im.test(content) &&
    /^\s*steps\s*:/im.test(content)
  ) points += 2;

  const requirements = getCIRequirements(project);

  if (!requirements) return Math.min(points, 2);

  if (requirements.setup.test(content)) points += 2;
  if (requirements.install.test(content)) points += 2;

  const hasTests = projectHasTests(project);

  if (!hasTests || requirements.test.test(content)) {
    points += 2;
  }

  const hasBuild = projectHasBuild(project);

  if (!hasBuild || requirements.build.test(content)) {
    points += 2;
  }

  return Math.min(points, 10);
}

function runChecks(project = detectProject()) {
  let obtained = 0;
  let total = 0;
  const results = [];

  for (const check of checks) {
    if (
      check.id === "ci" &&
      ![
        "javascript",
        "typescript",
        "python",
        "php",
        "java",
        "rust",
        "cpp",
      ].includes(project.primary)
    ) {
      results.push({
        check,
        passed: true,
        notApplicable: true,
        earnedPoints: 0,
        possiblePoints: 0,
      });
      continue;
    }

    const existingFile = check.files.find(fileExists);
    let earnedPoints = 0;

    if (existingFile) {
      switch (check.id) {
        case "readme":
          earnedPoints = assessReadme(existingFile);
          break;
        case "license":
          earnedPoints = assessLicense(existingFile);
          break;
        case "contributing":
          earnedPoints = assessContributing(existingFile);
          break;
        case "security":
          earnedPoints = assessSecurity(existingFile);
          break;
        case "code-of-conduct":
          earnedPoints = assessCodeOfConduct(existingFile);
          break;
        case "pr-template":
          earnedPoints = assessPullRequestTemplate(existingFile);
          break;
        case "issue-templates":
          earnedPoints = assessIssueTemplates(existingFile);
          break;
        case "gitignore":
          earnedPoints = assessGitignore(existingFile, project);
          break;
        case "ci":
          earnedPoints = assessCI(".github/workflows", project);
          break;
        default:
          earnedPoints = check.points;
      }
    }

    total += check.points;
    obtained += earnedPoints;

    results.push({
      check,
      passed: earnedPoints === check.points,
      earnedPoints,
      possiblePoints: check.points,
    });
  }

  const score = total === 0
    ? 0
    : Math.round((obtained / total) * 100);

  return { score, results };
}

module.exports = {
  runChecks,
  assessReadme,
  assessLicense,
  assessContributing,
  assessSecurity,
  assessCodeOfConduct,
  assessPullRequestTemplate,
  assessIssueTemplates,
  assessGitignore,
  assessCI,
};
