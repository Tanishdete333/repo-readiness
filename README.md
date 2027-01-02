# Repo Readiness

**Check how ready your repository is for contributors, then generate the missing files.**

Repo Readiness is a Node.js CLI tool that evaluates your repository's contributor-readiness, identifies missing or incomplete documentation and configuration, and generates useful starter files.

It supports multiple programming languages and frameworks, with project-aware scoring and CI workflow generation.

## Features

- Detects JavaScript, TypeScript, Python, PHP, Java, Rust, C++, and web projects.
- Detects popular frameworks such as React, Next.js, Express, Vue, Angular, Svelte, NestJS, Nuxt, Django, Flask, and FastAPI.
- Scores repository documentation and configuration.
- Identifies missing or incomplete files.
- Generates project-specific starter files.
- Generates CI workflows for supported project types.
- Supports JSON output for automation.
- Supports dry-run previews.
- Skips existing files instead of overwriting them.

## Requirements

- Node.js 18 or later
- npm (included with Node.js)

## How It Works

1. **Detects your project** — identifies the project type and supported frameworks using repository files and configuration.
2. **Checks repository readiness** — evaluates documentation, templates, CI configuration, and other important files.
3. **Calculates a score** — scores applicable checks and normalizes the result to a scale of 0–100.
4. **Generates missing files** — optionally creates useful starter files without overwriting existing ones.

## Quick Start

You don't need to install Repo Readiness globally.

Navigate to your project directory and run:

```bash
npx repo-readiness check
```

Preview the files that could be generated:

```bash
npx repo-readiness init --dry-run
```

Generate the missing files:

```bash
npx repo-readiness init
```

## Installation

### Run with npx

Run commands without a global installation:

```bash
npx repo-readiness check
```

### Install globally

```bash
npm install -g repo-readiness
```

Then use the CLI directly:

```bash
repo-readiness check
```

## Commands

| Command | Description |
|---|---|
| `repo-readiness check` | Checks and scores the current repository |
| `repo-readiness check --json` | Returns structured JSON results |
| `repo-readiness init` | Generates missing starter files |
| `repo-readiness init --dry-run` | Previews file generation without writing |
| `repo-readiness --help` | Displays CLI usage information |

## What Does It Check?

Repo Readiness evaluates the following areas:

- README
- LICENSE
- CONTRIBUTING.md
- CODE_OF_CONDUCT.md
- SECURITY.md
- GitHub issue templates
- Pull request template
- CI workflow
- .gitignore

It also checks for common problems, including placeholder README content, missing installation instructions, and environment files that are not properly ignored.

## Scoring

Each applicable check contributes points to the repository's readiness score.

The final score is normalized to a scale of **0–100**.

Checks that do not apply to a project are excluded from the applicable-points denominator.

A score of **70 or higher** is considered passing.

The CLI exits with:

- `0` when the score is 70 or higher.
- `1` when the score is below 70.

This makes Repo Readiness suitable for use in automated workflows.

### Example Output

The following is an example of the human-readable output:

```text
Project type: javascript

✓ README                   10/10
✓ LICENSE                  10/10
✓ Contributing guide       10/10
✓ Code of conduct          10/10
✓ Security policy          10/10
✓ Issue templates          10/10
✓ Pull request template    10/10
✓ CI workflow              10/10
~ .gitignore               8/10
  - Update your .gitignore to exclude missing project-specific files and folders.
Points: 88/90 applicable points
Score: 98/100
```

Your actual score and check results will depend on your repository.

## File Generation

The `init` command can generate up to 10 starter files:

```text
CONTRIBUTING.md
SECURITY.md
.gitignore
README.md
LICENSE
CODE_OF_CONDUCT.md
.github/
├── PULL_REQUEST_TEMPLATE.md
├── ISSUE_TEMPLATE/
│   ├── bug_report.yml
│   └── feature_request.yml
└── workflows/
    └── ci.yml
```

Generated content is tailored using detected project information and available package metadata.

**Important behaviour:**

- Existing files are skipped.
- Files that are not applicable to a project are skipped.
- `--dry-run` previews changes without creating files.
- Generated files are starter drafts and should be reviewed before committing.

## JSON Output

For scripts and automation, use:

```bash
repo-readiness check --json
```

The JSON output includes:

- Overall score
- Detected project information
- Frameworks
- Individual check results
- Passed, incomplete, and not-applicable statuses
- Earned and possible points
- Warnings

Example response structure:

```json
{
  "score": 98,
  "project": {
    "types": ["javascript"],
    "primary": "javascript",
    "frameworks": []
  },
  "passed": true,
  "checks": [],
  "warnings": []
}
```

The example is abbreviated; actual output includes individual check results.

## Use in GitHub Actions

You can use Repo Readiness as a CI check to enforce a minimum readiness score.

Create `.github/workflows/repo-readiness.yml`:

```yaml
name: Repository Readiness

on:
  push:
  pull_request:

jobs:
  readiness:
    runs-on: ubuntu-latest

    steps:
      - name: Check out repository
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Check repository readiness
        run: npx --yes repo-readiness check
```

The command exits with code `1` if the score is below 70, causing the workflow to fail.

## Limitations

- Checks are performed on local repository files.
- The tool does not currently use the GitHub API.
- It evaluates the directory in which the command is executed, not every nested repository.
- Detection relies on recognizable project files and configuration.
- File checks cannot guarantee the quality of every document.
- Generated files are starter templates, not fully customized project policies.
- Review generated files before committing them.

## Contributing

Contributions, bug reports, and feature suggestions are welcome.

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
