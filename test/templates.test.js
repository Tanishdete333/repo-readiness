
const test = require("node:test");
const assert = require("node:assert");
const {
  contributing,
  readme,
  pullRequestTemplate,
} = require("../src/templates");

const PLACEHOLDER_TEST = 'echo "Error: no test specified" && exit 1';

test("contributing mentions npm test only when a real test script exists", () => {
  const withTest = contributing({ name: "demo", scripts: { test: "jest" } });
  const withoutTest = contributing({
    name: "demo",
    scripts: { test: PLACEHOLDER_TEST },
  });

  assert.ok(withTest.includes("npm test"));
  assert.ok(!withoutTest.includes("npm test"));
});

test("readme uses a fallback when the description is missing", () => {
  const text = readme({ name: "demo" });
  assert.ok(text.includes("Describe what this project does."));
});

test("readme shows Usage only when a dev or start script exists", () => {
  const withDev = readme({ name: "demo", scripts: { dev: "node server.js" } });
  const withoutScripts = readme({ name: "demo" });

  assert.ok(withDev.includes("npm run dev"));
  assert.ok(!withoutScripts.includes("## Usage"));
});

// PULL REQUEST TEMPLATE tests

test("pull request template includes all required sections", () => {
  const template = pullRequestTemplate();

  assert.ok(template.includes("## Description"));
  assert.ok(template.includes("## Related Issue"));
  assert.ok(template.includes("## Testing"));
  assert.ok(template.includes("## Checklist"));
});

test("pull request template includes contributor guidance", () => {
  const template = pullRequestTemplate();

  assert.ok(template.includes("Closes #"));
  assert.ok(template.includes("Describe how you tested"));
  assert.ok(template.includes("I have tested my changes."));
  assert.ok(template.includes("updated the documentation"));
});

test("Next.js README includes framework-specific instructions", () => {
  const text = readme(
    {
      name: "next-demo",
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
      },
    },
    {
      primary: "javascript",
      frameworks: ["nextjs", "react"],
    }
  );

  assert.ok(text.includes("Next.js"));
  assert.ok(text.includes("npm run dev"));
  assert.ok(text.includes("npm run build"));
  assert.ok(text.includes("npm start"));
});

test("Express README identifies the Express framework", () => {
  const text = readme(
    {
      name: "api-demo",
      scripts: { start: "node server.js" },
    },
    {
      primary: "javascript",
      frameworks: ["express"],
    }
  );

  assert.ok(text.includes("Express"));
});

test("Django README identifies the Django framework", () => {
  const text = readme(
    { name: "django-demo" },
    {
      primary: "python",
      frameworks: ["django"],
    }
  );

  assert.ok(text.includes("Django"));
  assert.ok(text.includes("python"));
});
