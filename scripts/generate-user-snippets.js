#!/usr/bin/env node

/**
 * Standalone generator that writes customized snippet files into the user's
 * Zed snippets directory (~/.config/zed/snippets). This is the closest Zed
 * equivalent to the configurable VSCode extension, because Zed extensions cannot
 * modify snippets at runtime or read arbitrary user settings today.
 *
 * Usage:
 *   node scripts/generate-user-snippets.js
 *
 * The script reads ~/.config/zed/es-js-snippets-config.json (creating a default
 * one if it does not exist) and emits javascript.json, typescript.json and
 * tsx.json into ~/.config/zed/snippets/.
 */

const fs = require("fs");
const path = require("path");
const os = require("os");

const HOME = os.homedir();
const ZED_CONFIG_DIR =
  process.platform === "win32"
    ? path.join(process.env.LOCALAPPDATA || HOME, "Zed", "config")
    : path.join(HOME, ".config", "zed");

const CONFIG_PATH = path.join(ZED_CONFIG_DIR, "es-js-snippets-config.json");
const SNIPPETS_DIR = path.join(ZED_CONFIG_DIR, "snippets");

const DEFAULT_CONFIG = {
  importReactOnTop: false,
  typescriptPropsStatePrefix: "type",
  includeReactNative: true,
  includeReduxToolkit: true,
  includePropTypes: true,
  includeReactRouter: true,
  includeTests: true,
};

function ensureConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    fs.mkdirSync(ZED_CONFIG_DIR, { recursive: true });
    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify(DEFAULT_CONFIG, null, 2) + "\n"
    );
    console.log(`Created default config at ${CONFIG_PATH}`);
  }
  const raw = fs.readFileSync(CONFIG_PATH, "utf8");
  return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
}

function loadSource() {
  const sourcePath = path.join(
    __dirname,
    "..",
    "vendor",
    "vscode-react-javascript-snippets-generated.json"
  );
  return JSON.parse(fs.readFileSync(sourcePath, "utf8"));
}

function categoryForKey(key, prefix) {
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
}

// Snippets whose component body does not already import from 'react' and that
// need `import React from 'react'` when importReactOnTop is enabled.
const NEEDS_REACT_IMPORT = new Set([
  "reactFunctionalComponent",
  "reactFunctionalExportComponent",
  "reactFunctionalComponentWithPropTypes",
  "reactFunctionalComponentRedux",
  "reactArrowFunctionComponent",
  "reactArrowFunctionExportComponent",
  "reactArrowFunctionComponentWithPropTypes",
  "reactFunctionMemoComponent",
  "reactFunctionMemoComponentWithPropTypes",
  "reactNativeFunctionalComponent",
  "reactNativeFunctionalComponentWithStyles",
  "reactNativeFunctionalExportComponent",
  "reactNativeFunctionalExportComponentWithStyles",
  "reactNativeExtendedFunctional",
]);

function applyReactImport(body) {
  const first = body[0] || "";
  if (first.startsWith("import React from 'react'")) return body;
  if (first.startsWith("import ")) {
    return ["import React from 'react'", "", ...body];
  }
  return ["import React from 'react'", "", ...body];
}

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

function transformSnippet(key, snippet, config) {
  const body = sanitizeForZed([...snippet.body]);

  // importReactOnTop toggle.
  if (key === "importReact") {
    body.length = 0;
    body.push(config.importReactOnTop ? "import React from 'react'" : "");
  } else if (config.importReactOnTop && NEEDS_REACT_IMPORT.has(key)) {
    body.splice(0, body.length, ...applyReactImport(body));
  }

  // TypeScript Props/State prefix toggle.
  if (config.typescriptPropsStatePrefix === "interface") {
    for (let i = 0; i < body.length; i++) {
      body[i] = body[i]
        .replace(/^type Props = \{\}$/, "interface Props {}")
        .replace(/^type State = \{\}$/, "interface State {}");
    }
  } else {
    for (let i = 0; i < body.length; i++) {
      body[i] = body[i]
        .replace(/^interface Props \{\}$/, "type Props = {}")
        .replace(/^interface State \{\}$/, "type State = {}");
    }
  }

  return { ...snippet, body };
}

function shouldInclude(key, prefix, category, config) {
  if (category === "reactNative" && !config.includeReactNative) return false;
  if (category === "redux" && !config.includeReduxToolkit) return false;
  if (category === "propTypes" && !config.includePropTypes) return false;
  if (category === "router" && !config.includeReactRouter) return false;
  if (category === "tests" && !config.includeTests) return false;
  return true;
}

function buildZedSnippets(source, config) {
  const out = {};
  for (const [key, snippet] of Object.entries(source)) {
    const category = categoryForKey(key, snippet.prefix);
    if (!shouldInclude(key, snippet.prefix, category, config)) continue;

    const transformed = transformSnippet(key, snippet, config);
    out[key] = {
      prefix: transformed.prefix,
      body: transformed.body,
    };
    if (transformed.description) {
      out[key].description = transformed.description;
    }
  }
  return out;
}

function main() {
  const config = ensureConfig();
  const source = loadSource();
  const zedSnippets = buildZedSnippets(source, config);

  fs.mkdirSync(SNIPPETS_DIR, { recursive: true });

  const files = ["javascript.json", "typescript.json", "tsx.json"];
  for (const file of files) {
    fs.writeFileSync(
      path.join(SNIPPETS_DIR, file),
      JSON.stringify(zedSnippets, null, 2) + "\n"
    );
  }

  console.log(
    `Generated ${Object.keys(zedSnippets).length} snippets in ${SNIPPETS_DIR}`
  );
  console.log("Active flags:", JSON.stringify(config, null, 2));
}

main();
