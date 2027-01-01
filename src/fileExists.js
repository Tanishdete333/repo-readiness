
const fs = require("fs");
const path = require("path");

function fileExists(relativePath) {
  const fullPath = path.join(process.cwd(), relativePath);

  if (!fs.existsSync(fullPath)) {
    return false;
  }

  const stats = fs.statSync(fullPath);

  if (stats.isFile()) {
    return true;
  }

  if (stats.isDirectory()) {
    return fs.readdirSync(fullPath).some((entry) =>
      fileExists(path.join(relativePath, entry))
    );
  }

  return false;
}

module.exports = { fileExists };
