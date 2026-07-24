import { Resvg } from "@resvg/resvg-js";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const write = process.argv.includes("--write");
const errors = [];
const expectedLogoSha256 = "c6f3c98cbfad6b29c5aa97be2ac423fc7f0811f26b6ff1102b493ec91942570b";

const requiredFiles = [
  ".gitattributes",
  ".gitignore",
  "AGENTS.md",
  "README.md",
  "REFERENCE.md",
  "brand.manifest.json",
  "CONTRIBUTING.md",
  "CHANGELOG.md",
  "LICENSE.md",
  "LICENSES/MIT.txt",
  "TRADEMARKS.md",
  "SECURITY.md",
  ".github/PULL_REQUEST_TEMPLATE.md",
  ".github/CODEOWNERS",
  ".github/dependabot.yml",
  ".github/workflows/check.yml",
  "package.json",
  "package-lock.json",
  "assets/logo/README.md",
  "assets/logo/svg/polybridge-mark.svg",
  "assets/logo/png/polybridge-mark-256.png",
  "assets/logo/png/polybridge-mark-512.png",
  "assets/logo/png/polybridge-mark-1024.png",
  "tokens/brand.tokens.json",
  "tokens/brand.css",
  "scripts/check.mjs"
];
const generatedFiles = new Set([
  "tokens/brand.css",
  "assets/logo/png/polybridge-mark-256.png",
  "assets/logo/png/polybridge-mark-512.png",
  "assets/logo/png/polybridge-mark-1024.png"
]);
const allowedFiles = new Set(requiredFiles);

const fontExtensions = new Set([".eot", ".otf", ".ttf", ".woff", ".woff2"]);
const secretNames = new Set([
  ".env",
  ".npmrc",
  "id_rsa",
  "id_dsa",
  "id_ecdsa",
  "id_ed25519"
]);
const secretExtensions = [".pem", ".key", ".p12", ".pfx"];
const textExtensions = new Set([".css", ".js", ".json", ".md", ".mjs", ".txt", ".yaml", ".yml"]);
const textFileNames = new Set([".gitattributes", ".gitignore", "CODEOWNERS"]);
const blockedPublicStrings = [
  ["crowdvector", "/", "web"].join(""),
  ["external", "/apps/polybridge-landing"].join(""),
  ["This repository is ", "pr", "ivate"].join(""),
  ["Do ", "not make it ", "public"].join(""),
  ["Needs ", "approval"].join(""),
  ["controlled usability ", "test"].join(""),
  ["controlled application ", "test"].join(""),
  ["controlled full-", "length"].join(""),
  ["source", " of truth for PolyBridge ", "branding"].join("")
];
const blockedPublicHashRules = [
  {
    label: "legacy provenance commit",
    length: 40,
    sha256: "600cfd450cd1bdde57d764bedf6c975fdce83876f59d93ce5fd576d6761dd571"
  }
];
const deletedFileReferences = [
  ["BRAND", "_GUIDE.md"].join(""),
  ["WRITING", "_GUIDE.md"].join("")
];

function pathOf(path) {
  return join(root, path);
}

function readText(path) {
  return readFileSync(pathOf(path), "utf8");
}

function readJson(path) {
  try {
    return JSON.parse(readText(path));
  } catch (error) {
    errors.push(`${path} is invalid JSON: ${error.message}`);
    return undefined;
  }
}

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
    } else {
      files.push(full);
    }
  }
  return files;
}

function isTextLike(relativePath) {
  const fileName = relativePath.split("/").at(-1);
  const lowerPath = relativePath.toLowerCase();
  const dotIndex = lowerPath.lastIndexOf(".");
  const extension = dotIndex >= 0 ? lowerPath.slice(dotIndex) : "";
  return textExtensions.has(extension) || textFileNames.has(fileName);
}

function containsBlockedHash(content, rule) {
  for (let index = 0; index <= content.length - rule.length; index += 1) {
    const candidate = content.slice(index, index + rule.length);
    if (/^[0-9a-f]+$/i.test(candidate) && sha256(candidate) === rule.sha256) {
      return true;
    }
  }
  return false;
}

function assertFileExists(path, label) {
  try {
    const stats = statSync(pathOf(path));
    if (!stats.isFile()) {
      errors.push(`${label} points to ${path}, which is not a file.`);
      return false;
    }
  } catch {
    errors.push(`${label} points to ${path}, which does not exist.`);
    return false;
  }
  return true;
}

function validateManifestPath(path, label) {
  if (typeof path !== "string" || path.trim() === "") {
    errors.push(`${label} must be a non-empty repository-relative path.`);
    return false;
  }

  if (
    path.includes("..") ||
    isAbsolute(path) ||
    /^[a-z][a-z0-9+.-]*:/i.test(path) ||
    path.includes("\\")
  ) {
    errors.push(`${label} must be a repository-relative path without .., URLs, absolute paths or backslashes.`);
    return false;
  }

  if (!allowedFiles.has(path)) {
    errors.push(`${label} points to ${path}, which is not part of the expected repository structure.`);
    return false;
  }

  return assertFileExists(path, label);
}

function readPngSize(path) {
  const bytes = readFileSync(pathOf(path));
  const pngSignature = "89504e470d0a1a0a";
  if (bytes.subarray(0, 8).toString("hex") !== pngSignature) {
    errors.push(`${path} is not a valid PNG file.`);
    return undefined;
  }

  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20)
  };
}

function validateManifest(manifest, packageVersion, actualLogoSha256) {
  if (!manifest) return;

  if (manifest.schemaVersion !== 1) {
    errors.push("brand.manifest.json schemaVersion must equal 1.");
  }

  if (manifest.name !== "PolyBridge") {
    errors.push("brand.manifest.json name must equal PolyBridge.");
  }

  if (packageVersion && manifest.version !== packageVersion) {
    errors.push(`brand.manifest.json version is ${manifest.version ?? "missing"}; expected ${packageVersion}.`);
  }

  if (manifest.website !== "https://polybridge.ai/") {
    errors.push("brand.manifest.json website must equal https://polybridge.ai/.");
  }

  validateManifestPath(manifest.reference, "brand.manifest.json reference");

  const logo = manifest.assets?.logo;
  validateManifestPath(logo?.svg, "brand.manifest.json assets.logo.svg");

  if (logo?.sha256 !== actualLogoSha256) {
    errors.push(`brand.manifest.json assets.logo.sha256 is ${logo?.sha256 ?? "missing"}; expected actual SVG hash ${actualLogoSha256}.`);
  }

  if (logo?.sha256 !== expectedLogoSha256) {
    errors.push(`brand.manifest.json assets.logo.sha256 must equal ${expectedLogoSha256}.`);
  }

  if (!Array.isArray(logo?.png)) {
    errors.push("brand.manifest.json assets.logo.png must be an array.");
  } else {
    for (const [index, png] of logo.png.entries()) {
      const label = `brand.manifest.json assets.logo.png[${index}]`;
      const hasPath = validateManifestPath(png?.path, `${label}.path`);

      if (!Number.isInteger(png?.width) || png.width <= 0) {
        errors.push(`${label}.width must be a positive integer.`);
      }

      if (!Number.isInteger(png?.height) || png.height <= 0) {
        errors.push(`${label}.height must be a positive integer.`);
      }

      if (hasPath) {
        const actualSize = readPngSize(png.path);
        if (actualSize && (png.width !== actualSize.width || png.height !== actualSize.height)) {
          errors.push(`${label} dimensions are ${png.width} x ${png.height}; actual file is ${actualSize.width} x ${actualSize.height}.`);
        }
      }
    }
  }

  validateManifestPath(manifest.tokens?.json, "brand.manifest.json tokens.json");
  validateManifestPath(manifest.tokens?.css, "brand.manifest.json tokens.css");
  validateManifestPath(manifest.license?.overview, "brand.manifest.json license.overview");
  validateManifestPath(manifest.license?.text, "brand.manifest.json license.text");
  validateManifestPath(manifest.license?.trademarks, "brand.manifest.json license.trademarks");
}

function assertTextIncludes(path, expected, label) {
  const content = readText(path);
  if (!content.includes(expected)) {
    errors.push(`${path} must reference ${label}.`);
  }
}

function compareOrWrite(path, content) {
  const fullPath = pathOf(path);
  const next = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");

  if (write) {
    let current = Buffer.alloc(0);
    try {
      current = readFileSync(fullPath);
    } catch {
      current = Buffer.alloc(0);
    }
    if (!current.equals(next)) {
      writeFileSync(fullPath, next);
    }
    return;
  }

  let current;
  try {
    current = readFileSync(fullPath);
  } catch {
    errors.push(`${path} is missing. Run npm run build.`);
    return;
  }
  if (!current.equals(next)) {
    errors.push(`${path} is not current. Run npm run build.`);
  }
}

function validateTokenTree(node, path) {
  if (!node || typeof node !== "object" || Array.isArray(node)) {
    errors.push(`${path} must be an object.`);
    return;
  }

  if (Object.hasOwn(node, "value")) {
    const valueType = typeof node.value;
    if (valueType !== "string" && valueType !== "number") {
      errors.push(`${path}.value must be a string or number.`);
    }
    if (typeof node.description !== "string" || node.description.trim() === "") {
      errors.push(`${path}.description is required.`);
    }
    return;
  }

  for (const [key, value] of Object.entries(node)) {
    validateTokenTree(value, `${path}.${key}`);
  }
}

function toKebab(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function collectTokens(node, path = []) {
  if (node && typeof node === "object" && Object.hasOwn(node, "value")) {
    return [{ name: `--pb-${path.map(toKebab).join("-")}`, value: node.value }];
  }

  return Object.entries(node).flatMap(([key, value]) =>
    collectTokens(value, [...path, key])
  );
}

function buildCss(tokens) {
  const lines = [
    "/* Source: tokens/brand.tokens.json. */",
    ":root {"
  ];

  for (const token of collectTokens(tokens)) {
    lines.push(`  ${token.name}: ${token.value};`);
  }

  lines.push("}", "");
  return `${lines.join("\n")}`;
}

function renderLogoPng(size) {
  const svg = readFileSync(pathOf("assets/logo/svg/polybridge-mark.svg"));
  const image = new Resvg(svg, {
    fitTo: {
      mode: "width",
      value: size
    }
  });
  return image.render().asPng();
}

for (const file of requiredFiles) {
  try {
    const stats = statSync(pathOf(file));
    if (!stats.isFile()) {
      errors.push(`${file} must be a file.`);
    }
  } catch {
    if (!write || !generatedFiles.has(file)) {
      errors.push(`${file} is missing.`);
    }
  }
}

let tokens;
tokens = readJson("tokens/brand.tokens.json");

const packageJson = readJson("package.json");
const packageLock = readJson("package-lock.json");
const manifest = readJson("brand.manifest.json");

if (tokens) {
  validateTokenTree(tokens, "tokens");
  compareOrWrite("tokens/brand.css", buildCss(tokens));
}

const packageVersion = packageJson?.version;
if (typeof packageVersion !== "string" || packageVersion.trim() === "") {
  errors.push("package.json version must be a non-empty string.");
} else {
  const lockVersion = packageLock?.version;
  if (lockVersion !== packageVersion) {
    errors.push(`package-lock.json version is ${lockVersion ?? "missing"}; expected ${packageVersion}.`);
  }

  const lockRootVersion = packageLock?.packages?.[""]?.version;
  if (lockRootVersion !== packageVersion) {
    errors.push(`package-lock.json root package version is ${lockRootVersion ?? "missing"}; expected ${packageVersion}.`);
  }
}

for (const size of [256, 512, 1024]) {
  compareOrWrite(
    `assets/logo/png/polybridge-mark-${size}.png`,
    renderLogoPng(size)
  );
}

const logoSha256 = sha256(readFileSync(pathOf("assets/logo/svg/polybridge-mark.svg")));
if (logoSha256 !== expectedLogoSha256) {
  errors.push(`assets/logo/svg/polybridge-mark.svg has SHA-256 ${logoSha256}; expected ${expectedLogoSha256}. Keep the logo SVG unchanged.`);
}

validateManifest(manifest, packageVersion, logoSha256);

assertTextIncludes("README.md", "brand.manifest.json", "brand.manifest.json");
assertTextIncludes("README.md", "AGENTS.md", "AGENTS.md");
assertTextIncludes("AGENTS.md", "brand.manifest.json", "brand.manifest.json");
assertTextIncludes("AGENTS.md", "REFERENCE.md", "REFERENCE.md");
assertTextIncludes("AGENTS.md", "tokens/brand.tokens.json", "tokens/brand.tokens.json");
assertTextIncludes("AGENTS.md", "tokens/brand.css", "tokens/brand.css");
assertTextIncludes("AGENTS.md", "assets/logo/svg/polybridge-mark.svg", "assets/logo/svg/polybridge-mark.svg");
assertTextIncludes("AGENTS.md", "npm ci", "npm ci");
assertTextIncludes("AGENTS.md", "npm run build", "npm run build");
assertTextIncludes("AGENTS.md", "npm run check", "npm run check");

for (const file of walk(root)) {
  const relativePath = relative(root, file);
  const fileName = relativePath.split("/").at(-1);
  const lowerPath = relativePath.toLowerCase();
  const dotIndex = lowerPath.lastIndexOf(".");
  const extension = dotIndex >= 0 ? lowerPath.slice(dotIndex) : "";

  if (fontExtensions.has(extension)) {
    errors.push(`${relativePath} is a font binary. Remove font binaries.`);
  }

  if (
    !allowedFiles.has(relativePath)
  ) {
    errors.push(`${relativePath} is not part of the expected repository structure.`);
  }

  if (
    secretNames.has(fileName) ||
    fileName.startsWith(".env.") ||
    secretExtensions.some((secretExtension) => lowerPath.endsWith(secretExtension))
  ) {
    errors.push(`${relativePath} looks like a secret or environment file.`);
  }

  if (isTextLike(relativePath)) {
    const content = readFileSync(file, "utf8");
    for (const blockedString of blockedPublicStrings) {
      if (content.includes(blockedString)) {
        errors.push(`${relativePath} contains public-inappropriate text: ${blockedString}`);
      }
    }
    for (const blockedHashRule of blockedPublicHashRules) {
      if (containsBlockedHash(content, blockedHashRule)) {
        errors.push(`${relativePath} contains public-inappropriate text: ${blockedHashRule.label}`);
      }
    }
    for (const deletedFileReference of deletedFileReferences) {
      if (content.includes(deletedFileReference)) {
        errors.push(`${relativePath} references deleted file ${deletedFileReference}.`);
      }
    }
  }
}

if (errors.length) {
  console.error("Brand repository check failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("Brand repository check passed.");
console.log(`Logo SVG SHA-256: ${logoSha256}`);
