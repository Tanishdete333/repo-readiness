
const fs = require("fs");
const path = require("path");
const { fileExists } = require("./fileExists");
const { checks } = require("./checks");
const { detectProject } = require("./detectProject");

function assessReadme(relativePath) {
  const fullPath = path.join(process.cwd(), relativePath);
  const text = fs.readFileSync(fullPath, "utf8");
  const content = text.trim();

  if (!content) return 0;

  let points = 2;

  // Meaningful project description
  const lines = content.split("\n");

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
  ) {
    points += 2;
  }

  // Installation instructions
  const hasInstallation =
    /installation|install|getting started|setup/i.test(content) &&
    /install|setup|download|clone/i.test(content);

  if (hasInstallation) points += 2;

  // Usage instructions or examples
  const hasUsage =
    /usage|quick start|examples|getting started/i.test(content) ||
    /```[\s\S]*?```/.test(content);

  if (hasUsage) points += 2;

  // Additional documentation sections

const hasAdditionalDocs =
  /^##\s+(features|what it checks|commands|configuration|tests|testing|api|deployment|requirements|limitations)\b/im.test(
    content
  );


  if (hasAdditionalDocs) points += 2;

  return points;
}

function assessContributing(relativePath) {
  const fullPath = path.join(process.cwd(), relativePath);
  const content = fs.readFileSync(fullPath, "utf8").trim();

  if (!content) return 0;

  let points = 2;

  // Setup instructions
  if (
    /setup|getting started|installation/i.test(content) &&
    /clone|install|dependencies/i.test(content)
  ) {
    points += 2;
  }

  // Contribution workflow
  if (
    /branch|fork/i.test(content) &&
    /commit|pull request/i.test(content)
  ) {
    points += 2;
  }

  // Testing instructions
  if (/test|testing/i.test(content) && /run|npm test|command/i.test(content)) {
    points += 2;
  }

  // Clear submission guidelines
  if (
    /pull request/i.test(content) &&
    /describe|explain|changes|review/i.test(content)
  ) {
    points += 2;
  }

  return points;
}

function assessSecurity(relativePath) {
  const fullPath = path.join(process.cwd(), relativePath);
  const content = fs.readFileSync(fullPath, "utf8").trim();

  if (!content) return 0;

  let points = 2;

  // Vulnerability reporting instructions
  if (
    /report|reporting|disclose|disclosure/i.test(content) &&
    /vulnerabilit|security issue|security flaw/i.test(content)
  ) {
    points += 2;
  }

  // Private reporting method
  if (
    /private|privately|confidential|security advisory|security tab|email/i.test(
      content
    )
  ) {
    points += 2;
  }

  // Information to include in a report
  if (
    /steps to reproduce|reproduction steps|proof of concept|impact|description/i.test(
      content
    )
  ) {
    points += 2;
  }

  // Response and follow-up expectations
  if (
    /response|respond|acknowledge|timeline|follow.up|updates|resolution/i.test(
      content
    )
  ) {
    points += 2;
  }

  return points;
}

function assessCodeOfConduct(relativePath) {
  const fullPath = path.join(process.cwd(), relativePath);
  const content = fs.readFileSync(fullPath, "utf8").trim();

  if (!content) return 0;

  let points = 2;

  // Expected standards of behaviour
  if (
    /expected behavior|expected behaviour|our standards|community standards|respectful|respect/i.test(
      content
    )
  ) {
    points += 2;
  }

  // Unacceptable behaviour
  if (
    /unacceptable behavior|unacceptable behaviour|harassment|discrimination|abusive|offensive/i.test(
      content
    )
  ) {
    points += 2;
  }

  // Reporting instructions
  if (
    /report|reporting/i.test(content) &&
    /incident|violation|unacceptable behavior|unacceptable behaviour|harassment/i.test(
      content
    )
  ) {
    points += 2;
  }

  // Enforcement and consequences
  if (
    /enforcement|consequences|moderators|maintainers|warning|temporary ban|permanent ban/i.test(
      content
    )
  ) {
    points += 2;
  }

  return points;
}

function assessPullRequestTemplate(relativePath) {
  const fullPath = path.join(process.cwd(), relativePath);
  const content = fs.readFileSync(fullPath, "utf8").trim();

  if (!content) return 0;

  let points = 0;

  // Description of changes
  if (
    /description|what does this change|summary of changes/i.test(content) &&
    /describe|explain|changes|change/i.test(content)
  ) {
    points += 2;
  }

  // Related issue reference
  if (
    /related issue|closes #|fixes #|resolves #|issue reference/i.test(content)
  ) {
    points += 2;
  }

  // Testing instructions
  if (
    /testing|how did you test|tests performed/i.test(content) &&
    /test|tested|testing/i.test(content)
  ) {
    points += 2;
  }

  // Checklist section
  if (/^#{1,6}\s*checklist/im.test(content)) {
    points += 2;
  }

  // Meaningful checklist items
  const checklistItems = content.match(/^\s*-\s*\[[ xX]\]\s+.+/gm) || [];

  if (
    checklistItems.length >= 2 &&
    /test|tested|documentation|docs|guidelines|review/i.test(
      checklistItems.join(" ")
    )
  ) {
    points += 2;
  }

  return points;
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
      if (check.id === "readme") {
        earnedPoints = assessReadme(existingFile);
      } else if (check.id === "contributing") {
        earnedPoints = assessContributing(existingFile);
      } else if (check.id === "security") {
        earnedPoints = assessSecurity(existingFile);
      } else if (check.id === "code-of-conduct") {
        earnedPoints = assessCodeOfConduct(existingFile);
      } else if (check.id === "pr-template") {
        earnedPoints = assessPullRequestTemplate(existingFile);
      } else {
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

  const score = Math.round((obtained / total) * 100);

  return { score, results };
}

module.exports = {
  runChecks,
  assessReadme,
  assessContributing,
  assessSecurity,
  assessCodeOfConduct,
  assessPullRequestTemplate,
};
