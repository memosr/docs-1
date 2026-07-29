import { compareDeployableRoutes } from './deploy-output.mjs';

const result = compareDeployableRoutes(
  new URL('../src/pages/', import.meta.url),
  new URL('../build/public/', import.meta.url),
  { allowedPrefixes: ['/api/guardian', '/api/gateway'] },
);

if (result.missing.length > 0 || result.unexpected.length > 0) {
  const details = [
    ...result.missing.map((route) => `missing deployable route: ${route}`),
    ...result.unexpected.map((route) => `unexpected deployable route: ${route}`),
  ];
  throw new Error(details.join('\n'));
}

console.log('Deployable route output matches the source page tree.');
