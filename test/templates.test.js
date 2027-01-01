
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const {
  contributing,
  readme,
  pullRequestTemplate,
  ci,
} = require("../src/templates");

const PLACEHOLDER_TEST = 'echo "Error: no test specified" && exit 1';

function testProject(files, callback) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-ci-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    for (const [filename, content] of Object.entries(files)) {
      const fullPath = path.join(dir, filename);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content);
    }

    callback();
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// CONTRIBUTING tests

test("contributing mentions npm test only when a real test script exists", () => {
  const withTest = contributing({
    name: "demo",
    scripts: { test: "jest" },
  });

  const withoutTest = contributing({
    name: "demo",
    scripts: { test: PLACEHOLDER_TEST },
  });

  assert.ok(withTest.includes("npm test"));
  assert.ok(!withoutTest.includes("npm test"));
});

// README tests

test("readme uses a fallback when the description is missing", () => {
  const text = readme({ name: "demo" });
  assert.ok(text.includes("Describe what this project does."));
});

test("readme shows Usage only when a dev or start script exists", () => {
  const withDev = readme({
    name: "demo",
    scripts: { dev: "node server.js" },
  });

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

// FRAMEWORK README tests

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

// CI GENERATION tests

test("generates Node.js CI workflow", () => {
  const result = ci(
    { scripts: { test: "jest", build: "vite build" } },
    { primary: "javascript" }
  );

  assert.ok(result.includes("actions/setup-node@v4"));
  assert.ok(result.includes("npm install"));
  assert.ok(result.includes("npm test"));
  assert.ok(result.includes("npm run build"));
});

test("generates TypeScript CI workflow", () => {
  const result = ci(
    { scripts: { test: "jest" } },
    { primary: "typescript" }
  );

  assert.ok(result.includes("actions/setup-node@v4"));
  assert.ok(result.includes("npm test"));
});

test("generates Python CI workflow", () => {
  testProject(
    {
      "requirements.txt": "pytest\n",
      "tests/test_app.py": "def test_example():\n    assert True\n",
    },
    () => {
      const result = ci(null, { primary: "python" });

      assert.ok(result.includes("actions/setup-python@v5"));
      assert.ok(result.includes("pip install -r requirements.txt"));
      assert.ok(result.includes("pytest"));
    }
  );
});

test("generates PHP CI workflow", () => {
  testProject(
    {
      "composer.json": JSON.stringify({
        require: {},
        scripts: { test: "phpunit" },
      }),
      "phpunit.xml": "<phpunit/>",
    },
    () => {
      const result = ci(null, { primary: "php" });

      assert.ok(result.includes("setup-php@v2"));
      assert.ok(result.includes("composer install"));
      assert.ok(result.includes("composer test"));
    }
  );
});

test("generates Maven Java CI workflow", () => {
  testProject(
    { "pom.xml": "<project></project>" },
    () => {
      const result = ci(null, { primary: "java" });

      assert.ok(result.includes("actions/setup-java@v4"));
      assert.ok(result.includes("mvn -B verify"));
    }
  );
});

test("generates Gradle Java CI workflow", () => {
  testProject(
    {
      "build.gradle": "plugins {}",
      "gradlew": "",
    },
    () => {
      const result = ci(null, { primary: "java" });

      assert.ok(result.includes("./gradlew build"));
    }
  );
});

test("generates Rust CI workflow", () => {
  testProject(
    { "Cargo.toml": "[package]\nname = 'demo'\nversion = '0.1.0'\n" },
    () => {
      const result = ci(null, { primary: "rust" });

      assert.ok(result.includes("dtolnay/rust-toolchain@stable"));
      assert.ok(result.includes("cargo build --verbose"));
      assert.ok(result.includes("cargo test --verbose"));
    }
  );
});

test("generates C++ CMake CI workflow", () => {
  testProject(
    {
      "CMakeLists.txt": "cmake_minimum_required(VERSION 3.15)\nproject(Demo)\n",
    },
    () => {
      const result = ci(null, { primary: "cpp" });

      assert.ok(result.includes("cmake -S . -B build"));
      assert.ok(result.includes("cmake --build build"));
    }
  );
});

test("generates C++ Makefile CI workflow", () => {
  testProject(
    { Makefile: "all:\n\techo building\n" },
    () => {
      const result = ci(null, { primary: "cpp" });

      assert.ok(result.includes("run: make"));
    }
  );
});

test("returns null for unknown project types", () => {
  const result = ci(null, { primary: "unknown" });
  assert.strictEqual(result, null);
});

test("does not generate Node.js CI without package.json", () => {
  const result = ci(null, { primary: "javascript" });
  assert.strictEqual(result, null);
});
