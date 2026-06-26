# ES JS Snippets for Zed

A Zed port of the popular VSCode extension [vscode-react-javascript-snippets](https://github.com/r5n-labs/vscode-react-javascript-snippets) by r5n-labs (continuation of the original work by dsznajder).

It provides **197 code snippets** for React, React Native, Redux Toolkit, React Router v6, PropTypes, modern JavaScript/ES7+, TypeScript and TSX.

## Installation

Open Zed, run the **`zed: extensions`** action, and search for:

```
ES JS Snippets
```

Click **Install**. The snippets are available immediately in JavaScript, JSX, TypeScript and TSX files.

## Supported languages

- JavaScript (`javascript.json`)
- JSX (`javascript.json`)
- TypeScript (`typescript.json`)
- TSX (`tsx.json`)

All snippets are registered in every supported language so that prefixes like `rfc`, `tsrfc`, `useStateSnippet`, `clg`, `rxapi`, etc. work regardless of whether you are in a `.js`, `.jsx`, `.ts` or `.tsx` file.

## Snippet categories

| Category | Examples |
|----------|----------|
| JavaScript / ES7+ | `imp`, `imd`, `exp`, `enf`, `anfn`, `dob`, `dar`, `prom`, `sti`, `sto` |
| React | `rfc`, `rfce`, `rafc`, `rafce`, `rcc`, `rcep`, `rpc`, `rpcp`, `rmc`, `rmcp`, `rcredux` |
| React lifecycle / helpers | `cdm`, `cdup`, `cwun`, `scu`, `gdsfp`, `sst`, `ssf`, `props`, `state`, `cref`, `bnd` |
| React Hooks | `useStateSnippet`, `useEffectSnippet`, `useContextSnippet`, `useReducerSnippet`, `useCallbackSnippet`, `useMemoSnippet`, `useRefSnippet`, `useIdSnippet`, `useOptimisticSnippet`, etc. |
| React Native | `rnf`, `rnfe`, `rnfs`, `rnfes`, `rnc`, `rnce`, `rncs`, `rnstyle` |
| React Router v6 | `imbr`, `imrr`, `imbrc`, `imnav`, `impar`, `imcbr`, `rtrsetup`, `rtrla` |
| Redux / Redux Toolkit | `redux`, `rxaction`, `rxreducer`, `rxselect`, `rxslice`, `rxslicex`, `rxthunk`, `rxapi` |
| PropTypes | `pta`, `ptar`, `ptb`, `ptbr`, `ptf`, `ptfr`, `pto`, `ptor`, `pts`, `ptsr`, etc. |
| Console | `clg`, `clo`, `clj`, `cer`, `cwa`, `cin`, `ctl`, `ctm`, `cte`, `cgr`, `cge`, etc. |
| TypeScript | `tsrfc`, `tsrfce`, `tsrafc`, `tsrafce`, `tsrcc`, `tsrpc`, `exptp`, `expint` |
| Tests | `test`, `tit`, `tita`, `desc`, `stest`, `srtest`, `sntest`, `snrtest` |
| React 19 directives | `usc`, `uss` |

For the full list, open any snippet JSON file in the `snippets/` directory or press `Ctrl+Space` / `Cmd+Space` inside a supported file and type a prefix.

## How to use snippets

1. Place the cursor in a supported file.
2. Type the snippet prefix, for example `rfc`.
3. Select the snippet from the completion menu.
4. Press `Tab` to move through placeholders (`$1`, `$2`, etc.).
5. The final cursor position is at `$0`.

Example with `rfc`:

```jsx
export default function ComponentName() {
  return (
    <></>
  )
}
```

(`ComponentName` is the active placeholder; type the real name and press `Tab`.)

## Customization

Zed extensions cannot modify snippets at runtime based on user settings. To get a customized snippet set (for example, with `import React` on top, using `interface` instead of `type` in TypeScript, or excluding React Native / Redux Toolkit snippets), use the included standalone generator:

```bash
node scripts/generate-user-snippets.js
```

The first run creates `~/.config/zed/es-js-snippets-config.json`. Edit that file and rerun the script to regenerate `~/.config/zed/snippets/javascript.json`, `typescript.json` and `tsx.json`.

Available flags:

```json
{
  "importReactOnTop": false,
  "typescriptPropsStatePrefix": "type",
  "includeReactNative": true,
  "includeReduxToolkit": true,
  "includePropTypes": true,
  "includeReactRouter": true,
  "includeTests": true
}
```

User snippets override extension snippets.

## Differences from the VSCode extension

- **No runtime configuration**: toggles like `importReactOnTop` are handled by the standalone generator script, not by Zed settings.
- **No snippet search command**: Zed does not provide a custom snippet search dialog with a keyboard shortcut. Use the regular autocompletion by typing prefixes.
- **LSP variables removed**: the upstream extension uses VSCode-only features such as `${TM_FILENAME_BASE}` and regex transformations like `${1/(.*)/${1:/capitalize}/}`. Zed's snippet parser rejects these with errors such as `expected an integer` or `expected a closing brace`, so they have been replaced by standard placeholders (`${1:ComponentName}`, etc.). Component snippets now prompt you for the name instead of using the file name automatically.

## Credits

- Snippets are derived from [vscode-react-javascript-snippets](https://github.com/r5n-labs/vscode-react-javascript-snippets) by r5n-labs.
- Original VSCode extension by [dsznajder](https://github.com/dsznajder).

## License

MIT. See [LICENSE](./LICENSE).
