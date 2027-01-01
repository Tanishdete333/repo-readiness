
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { detectProject } = require("../src/detectProject");

function testProject(files, callback) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-detect-"));
  const original = process.cwd();

  try {
    for (const [filename, content] of Object.entries(files)) {
      fs.writeFileSync(path.join(dir, filename), content);
    }

    process.chdir(dir);
    callback(detectProject());
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("detects a Node.js project", () => {
  testProject({ "package.json": "{}" }, (result) => {
    assert.strictEqual(result.primary, "javascript");
    assert.ok(result.types.includes("javascript"));
  });
});

test("detects a TypeScript project", () => {
  testProject({
    "package.json": "{}",
    "tsconfig.json": "{}",
  }, (result) => {
    assert.strictEqual(result.primary, "typescript");
    assert.ok(result.types.includes("typescript"));
  });
});

test("detects a Python project", () => {
  testProject({ "requirements.txt": "" }, (result) => {
    assert.strictEqual(result.primary, "python");
  });
});

test("detects a PHP project", () => {
  testProject({ "composer.json": "{}" }, (result) => {
    assert.strictEqual(result.primary, "php");
  });
});

test("detects a Java project", () => {
  testProject({ "pom.xml": "<project></project>" }, (result) => {
    assert.strictEqual(result.primary, "java");
  });
});

test("detects a Rust project", () => {
  testProject({ "Cargo.toml": "" }, (result) => {
    assert.strictEqual(result.primary, "rust");
  });
});

test("detects a C++ project", () => {
  testProject({ "CMakeLists.txt": "" }, (result) => {
    assert.strictEqual(result.primary, "cpp");
  });
});

test("detects a web project", () => {
  testProject({ "index.html": "" }, (result) => {
    assert.strictEqual(result.primary, "web");
  });
});

test("returns unknown for an unrecognized repository", () => {
  testProject({}, (result) => {
    assert.strictEqual(result.primary, "unknown");
    assert.deepStrictEqual(result.types, []);
  });
});


test("detects React and Next.js frameworks", () => {
  testProject({
    "package.json": JSON.stringify({
      dependencies: {
        next: "^15.0.0",
        react: "^19.0.0",
      },
    }),
  }, (result) => {
    assert.ok(result.frameworks.includes("nextjs"));
    assert.ok(result.frameworks.includes("react"));
  });
});

test("detects Express framework", () => {
  testProject({
    "package.json": JSON.stringify({
      dependencies: {
        express: "^5.0.0",
      },
    }),
  }, (result) => {
    assert.ok(result.frameworks.includes("express"));
  });
});

test("detects Python frameworks", () => {
  testProject({
    "requirements.txt": "django\nflask\nfastapi\n",
  }, (result) => {
    assert.ok(result.frameworks.includes("django"));
    assert.ok(result.frameworks.includes("flask"));
    assert.ok(result.frameworks.includes("fastapi"));
  });
});

test("returns an empty frameworks array when no framework is detected", () => {
  testProject({
    "package.json": "{}",
  }, (result) => {
    assert.deepStrictEqual(result.frameworks, []);
  });
});


const jsFrameworks = [
  ["Vue", "vue"],
  ["Angular", "@angular/core"],
  ["Svelte", "svelte"],
  ["NestJS", "@nestjs/core"],
  ["Nuxt", "nuxt"],
];

for (const [name, dependency] of jsFrameworks) {
  test(`detects ${name} framework`, () => {
    testProject({
      "package.json": JSON.stringify({
        dependencies: {
          [dependency]: "^1.0.0",
        },
      }),
    }, (result) => {
      assert.ok(result.frameworks.includes(
        name === "NestJS" ? "nestjs" :
        name === "Angular" ? "angular" :
        name.toLowerCase()
      ));
    });
  });
}
