import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const loggerImport = /^import \{ createLogger \} from ["']vite["'];\r?\n/m;
const loggerCall = /createLogger\(void 0,\s*\{\s*allowClearScreen:\s*false,\s*prefix:\s*["']\[vocs\]["']\s*\}\);\r?\n?/m;
const relativeServerConfig = /(path(?:\$1)?)\.resolve\(import\.meta\.dirname,\s*["']\.\.\/vocs\.config\.js["']\)/g;

/**
 * Vocs' generated search module initializes a Vite logger but never uses it,
 * and its config loader assumes bundlers preserve the module directory.
 * Netlify rebundles the function, so remove the inert build-tool import and
 * anchor the generated config lookup to the deployed server directory.
 */
export async function prepareServerRuntime(serverDirectory) {
  const assetsDirectory = path.join(serverDirectory, 'assets');
  const entries = await readdir(assetsDirectory, { withFileTypes: true });
  let patchedFiles = 0;

  for (const entry of entries) {
    if (!entry.isFile() || !/^(search|config)-.*\.js$/.test(entry.name)) continue;

    const file = path.join(assetsDirectory, entry.name);
    const source = await readFile(file, 'utf8');
    let output = source;
    let patched = false;

    if (loggerImport.test(source)) {
      if (!loggerCall.test(source)) {
        throw new Error(
          `Refusing to remove the Vite import from ${entry.name}: the expected inert Vocs logger call changed.`,
        );
      }

      const remainingReferences = source.match(/\bcreateLogger\b/g)?.length ?? 0;
      if (remainingReferences !== 2) {
        throw new Error(
          `Refusing to patch ${entry.name}: createLogger has ${remainingReferences} references instead of 2.`,
        );
      }

      output = output.replace(loggerImport, '').replace(loggerCall, '');
      patched = true;
    }

    output = output.replace(relativeServerConfig, (_, pathIdentifier) => {
      patched = true;
      return `${pathIdentifier}.resolve(process.cwd(), "build/server/vocs.config.js")`;
    });

    if (patched) {
      await writeFile(file, output);
      patchedFiles += 1;
    }
  }

  return { patchedFiles };
}

const isMain = process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const serverDirectory = fileURLToPath(
    new URL('../build/server/', import.meta.url),
  );
  const result = await prepareServerRuntime(serverDirectory);
  console.log(
    result.patchedFiles === 0
      ? 'Vocs server runtime already clean.'
      : `Prepared ${result.patchedFiles} Vocs server asset for deployment.`,
  );
}
