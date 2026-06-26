// Build script that transforms the upstream VSCode generated.json into Zed snippet files.
// The upstream file is kept in vendor/ under its MIT license.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SOURCE = path.join(ROOT, "vendor", "vscode-react-javascript-snippets-generated.json");
const OUT_DIR = path.join(ROOT, "snippets");

const source = JSON.parse(fs.readFileSync(SOURCE, "utf8"));

// Categories mirror the sections of the upstream docs/Snippets.md.
const categoryOrder = [
  "basic",
  "imports",
  "react",
  "reactNative",
  "redux",
  "propTypes",
  "console",
  "hooks",
  "directives",
  "router",
  "tests",
  "hoc",
  "typescript",
];

const categoryForKey = (key, prefix) => {
  if (key.startsWith("typescript")) return "typescript";
  if (key.startsWith("reactNative")) return "reactNative";
  if (key.startsWith("react") || ["rcontext", "cref", "bnd"].includes(key)) return "react";
  if (key.startsWith("console")) return "console";
  if (key.startsWith("use") || key === "useSnippet") return "hooks";
  if (key.startsWith("propType")) return "propTypes";
  if (key.startsWith("import") || ["imp", "imn", "imd", "ime", "ima"].includes(prefix)) return "imports";
  if (key.startsWith("redux") || key.startsWith("rx") || key === "mappingToProps") return "redux";
  if (["usc", "uss"].includes(prefix)) return "directives";
  if (["rtrsetup", "rtrla"].includes(prefix)) return "router";
  if (
    [
      "describeBlock",
      "itBlock",
      "itAsyncBlock",
      "testBlock",
      "testAsyncBlock",
      "setupReactTest",
      "setupReactTestWithRedux",
      "setupReactNativeTest",
      "setupReactNativeTestWithRedux",
      "commentBigBlock",
    ].includes(key)
  ) {
    return "tests";
  }
  if (key.startsWith("hoc")) return "hoc";
  return "basic";
};

// Zed's snippet parser does not support LSP variables (e.g. ${TM_FILENAME_BASE})
// or regex transformations (e.g. ${1/(.*)/${1:/capitalize}/}). Strip them so the
// whole snippet file loads instead of failing with "expected an integer".
function sanitizeForZed(body) {
  return body.map((line) =>
    line
      .replace(/\${(\d+):\${TM_FILENAME_BASE}}/g, "${$1:ComponentName}")
      .replace(/\${TM_FILENAME_BASE}/g, "ComponentName")
      .replace(
        "const [${1:first}, set${1/(.*)/${1:/capitalize}/}] = useState(${2:second})",
        "const [${1:first}, set${2:First}] = useState(${3:second})"
      )
      .replace(
        "const [optimistic${1/(.*)/${1:/capitalize}/}, addOptimistic] = useOptimistic(",
        "const [optimistic${2:First}, addOptimistic] = useOptimistic("
      )
  );
}

// Convert upstream snippet shape to Zed snippet shape.
function toZedSnippet(key, snippet) {
  const out = {
    prefix: snippet.prefix,
    body: sanitizeForZed(snippet.body),
  };
  if (snippet.description) {
    out.description = snippet.description;
  }
  return out;
}

// Build a sorted record: category order first, then alphabetical by upstream key.
const entries = Object.entries(source).map(([key, snippet]) => ({
  key,
  category: categoryForKey(key, snippet.prefix),
  name: key,
  snippet: toZedSnippet(key, snippet),
}));

entries.sort((a, b) => {
  const catDiff = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
  if (catDiff !== 0) return catDiff;
  return a.name.localeCompare(b.name);
});

const zedSnippets = {};
for (const entry of entries) {
  zedSnippets[entry.name] = entry.snippet;
}

// In Zed, javascript.json applies to JavaScript *and* JSX. TypeScript and TSX have
// their own files. To match the upstream behaviour (all snippets are available in
// every supported language), we emit the same set to all three files. Users who want
// a smaller/typed-only set can run the user-snippet generator script instead.
const files = ["javascript.json", "typescript.json", "tsx.json"];

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const file of files) {
  fs.writeFileSync(path.join(OUT_DIR, file), JSON.stringify(zedSnippets, null, 2) + "\n");
}

console.log(`Wrote ${entries.length} snippets to ${files.join(", ")}`);
