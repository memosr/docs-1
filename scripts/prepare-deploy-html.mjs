import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { normalizeStylePreloads } from '../src/normalize-style-preloads.mjs';

export async function prepareDeployHtml(publicDirectory) {
  const entries = await readdir(publicDirectory, { recursive: true });
  let patchedHtmlFiles = 0;

  for (const entry of entries) {
    if (!entry.endsWith('.html')) continue;

    const file = path.join(publicDirectory, entry);
    const source = await readFile(file, 'utf8');
    const output = normalizeStylePreloads(source);
    if (output === source) continue;

    await writeFile(file, output);
    patchedHtmlFiles += 1;
  }

  return { patchedHtmlFiles };
}

const isMain = process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const publicDirectory = fileURLToPath(
    new URL('../build/public/', import.meta.url),
  );
  const result = await prepareDeployHtml(publicDirectory);
  console.log(
    result.patchedHtmlFiles === 0
      ? 'Static deploy HTML already clean.'
      : `Prepared ${result.patchedHtmlFiles} static HTML file for deployment.`,
  );
}
