const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { fileExists } = require("../src/fileExists");

test("an empty folder does not count, a folder with a file does", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();
  process.chdir(dir);

  try {
    fs.mkdirSync("workflows");
    assert.strictEqual(fileExists("workflows"), false);

    fs.writeFileSync(path.join("workflows", "ci.yml"), "name: CI");
    assert.strictEqual(fileExists("workflows"), true);
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
test("a directory containing only an empty subdirectory does not count", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    fs.mkdirSync("workflows");
    fs.mkdirSync(path.join("workflows", "nested"));

    assert.strictEqual(fileExists("workflows"), false);
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a directory containing a nested file counts as existing", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rr-"));
  const original = process.cwd();

  try {
    process.chdir(dir);

    fs.mkdirSync("workflows/nested", { recursive: true });
    fs.writeFileSync("workflows/nested/ci.yml", "name: CI");

    assert.strictEqual(fileExists("workflows"), true);
  } finally {
    process.chdir(original);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});