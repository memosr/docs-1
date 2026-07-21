import { readdirSync } from 'node:fs';
import { extname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const wakuAuxiliaryHtml = new Set(['404.html', '_root.d/index.html', '404.d/index.html']);

function visitFiles(root) {
  const files = [];

  function visit(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = `${directory}${sep}${entry.name}`;
      if (entry.isDirectory()) visit(path);
      else files.push(path);
    }
  }

  visit(root);
  return files;
}

function sourceRoute(root, file) {
  const sourcePath = relative(root, file).split(sep).join('/');
  const withoutExtension = sourcePath.slice(0, -extname(sourcePath).length);
  const routePath = withoutExtension === 'index' ? '' : withoutExtension.replace(/\/index$/, '');
  return routePath ? `/${routePath}` : '/';
}

function publicRoute(root, file) {
  const publicPath = relative(root, file).split(sep).join('/');
  if (!publicPath.endsWith('.html') || wakuAuxiliaryHtml.has(publicPath)) return undefined;
  const routePath =
    publicPath === 'index.html'
      ? ''
      : publicPath.endsWith('/index.html')
        ? publicPath.slice(0, -'/index.html'.length)
        : publicPath;
  return routePath ? `/${routePath}` : '/';
}

export function compareDeployableRoutes(
  sourcePagesDirectory,
  publicBuildDirectory,
  { allowedPrefixes = [] } = {},
) {
  const sourceRoot = fileURLToPath(sourcePagesDirectory);
  const publicRoot = fileURLToPath(publicBuildDirectory);
  const expected = new Set(
    visitFiles(sourceRoot)
      .filter((file) => /\.mdx?$/i.test(file))
      .map((file) => sourceRoute(sourceRoot, file)),
  );
  const deployed = new Set(
    visitFiles(publicRoot)
      .map((file) => publicRoute(publicRoot, file))
      .filter((route) => route !== undefined),
  );

  return {
    missing: [...expected].filter((route) => !deployed.has(route)).sort(),
    unexpected: [...deployed].filter((route) => (
      !expected.has(route)
      && !allowedPrefixes.some((prefix) => route === prefix || route.startsWith(`${prefix}/`))
    )).sort(),
  };
}
