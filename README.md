# ES JS Snippets for Zed

Extensión de snippets para Zed que replica, en la medida que permite el modelo de extensiones de Zed, el comportamiento de la extensión de VSCode **vscode-react-javascript-snippets** (r5n-labs), continuadora de **vscode-es7-javascript-react-snippets** (dsznajder).

Incluye snippets para:

- JavaScript / ES7+
- React (componentes de clase, funcionales, memo, hooks, lifecycle)
- React Native
- React Router v6
- Redux clásico y Redux Toolkit (RTK Query)
- PropTypes
- TypeScript / TSX
- Tests básicos

## Instalación como extensión de desarrollo

1. Clona o descarga este repositorio en tu equipo.
2. Abre Zed.
3. Ejecuta el comando de paleta **`zed: install dev extension`**.
4. Selecciona la carpeta raíz de este repositorio.
5. Zed cargará los snippets inmediatamente en los lenguajes registrados.

## Estructura de carpetas

```text
.
├── extension.toml                          # Metadatos y registro de snippets
├── LICENSE                                 # Licencia MIT
├── README.md                               # Este archivo
├── scripts/
│   ├── build-snippets.js                   # Genera los JSONs estáticos de la extensión
│   └── generate-user-snippets.js           # Genera snippets personalizados en ~/.config/zed/snippets
├── snippets/
│   ├── javascript.json                     # JavaScript y JSX
│   ├── typescript.json                     # TypeScript
│   └── typescriptreact.json                # TSX
└── vendor/
    └── vscode-react-javascript-snippets-generated.json
                                              # Artefacto original de la extensión VSCode
```

Zed asigna el scope según el nombre del archivo:

- `javascript.json` → JavaScript **y** JSX.
- `typescript.json` → TypeScript.
- `typescriptreact.json` → TSX.

Para mantener la misma experiencia de VSCode (todos los prefijos disponibles en todos los lenguajes soportados), los tres archivos contienen el mismo conjunto de snippets.

## Cómo añadir o modificar snippets

1. Edita el archivo JSON correspondiente en `snippets/`.
2. Cada entrada sigue el formato LSP estándar:

   ```json
   {
     "Nombre del snippet": {
       "prefix": "rfc",
       "body": [
         "export default function ${1:${TM_FILENAME_BASE}}() {",
         "  return (",
         "    <>$0</>",
         "  )",
         "}"
       ],
       "description": "Creates a React Functional Component with ES7 module system"
     }
   }
   ```

3. Reinicia Zed o recarga las extensiones para que los cambios surtan efecto.

Si prefieres regenerar los JSONs a partir del artefacto original de VSCode:

```bash
node scripts/build-snippets.js
```

## Configuración personalizada (alternativa al comando configurable de VSCode)

La extensión original de VSCode permite toggles como `reactSnippetsConfig.importReactOnTop` o `reactSnippetsConfig.languages`. Zed no expone hoy una API para que una extensión:

- Lea settings arbitrarios del usuario.
- Regenere o recargue snippets en caliente.
- Escriba directamente en el sistema de archivos desde un componente WASM.

Por eso se incluye un **script independiente** que genera archivos de snippets de usuario en `~/.config/zed/snippets/` según un archivo de configuración propio.

### Uso

```bash
node scripts/generate-user-snippets.js
```

La primera ejecución crea `~/.config/zed/es-js-snippets-config.json` con valores por defecto. Edita ese archivo para activar los flags que quieras:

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

Vuelve a ejecutar el script para regenerar `javascript.json`, `typescript.json` y `typescriptreact.json` en `~/.config/zed/snippets/`.

> Los snippets de usuario tienen prioridad sobre los de la extensión. Si generas tus propios archivos de usuario, Zed los usará en lugar de (o junto con) los de esta extensión.

## Publicación en el registro oficial de Zed

Para publicar la extensión en el registro de Zed se recomienda seguir estos pasos:

1. **Cumple los requisitos del registro:**
   - Licencia permisiva (esta extensión usa MIT).
   - Archivo `extension.toml` válido con `id`, `name`, `version`, `schema_version`, `authors`, `description`.
   - El `id` no puede contener las palabras `zed` ni `extension` y debe terminar en un sufijo descriptivo como `-snippets`. En este caso se usa `es-js-snippets`.

2. **Sube el repositorio a GitHub** (o similar) con la estructura indicada.

3. **Solicita la inclusión** en el repositorio [zed-industries/extensions](https://github.com/zed-industries/extensions) abriendo un PR que añada tu extensión como submódulo siguiendo las instrucciones del propio repositorio.

4. Asegúrate de que no se incluyan archivos de desarrollo innecesarios en el PR (node_modules, scripts temporales, etc.). Los JSONs de snippets deben estar presentes en `snippets/`.

## Limitaciones respecto a la extensión original de VSCode

- **Configuración en caliente:** no se puede cambiar el comportamiento de los snippets desde `settings.json` de Zed. La alternativa es el script `generate-user-snippets.js`.
- **`importReactOnTop` por defecto:** los snippets estáticos de la extensión usan el valor por defecto `false` (sin `import React` en componentes funcionales). Para el comportamiento legacy se debe usar el script de generación.
- **`typescriptPropsStatePrefix`:** los snippets TypeScript estáticos usan `type` por defecto. El script permite cambiar a `interface`.
- **Variables LSP:** se conservan variables como `${TM_FILENAME_BASE}` y transformaciones como `${1/(.*)/${1:/capitalize}/}`. Zed debería interpretarlas si su motor de snippets implementa el estándar LSP; de lo contrario aparecerán literalmente. Esto no se puede controlar desde la extensión.
- **Búsqueda de snippets:** Zed no expone hoy un comando de búsqueda de snippets con atajo de teclado como `Ctrl+Alt+R` / `⇧⌘R`. Los snippets se invocan directamente escribiendo su `prefix` y usando autocompletado.
- **Slash command en Rust/WASM:** no se incluye un componente WASM de configuración porque la API actual de Zed no permite leer settings arbitrarios ni regenerar snippets en caliente. El script Node.js es la alternativa más cercana.

## Créditos

Los snippets provienen de [vscode-react-javascript-snippets](https://github.com/r5n-labs/vscode-react-javascript-snippets) por r5n-labs, continuación de la extensión original de dsznajder. El artefacto generado se mantiene en `vendor/` bajo los términos de la licencia MIT.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
