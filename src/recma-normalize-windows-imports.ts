import { fromJs } from 'esast-util-from-js';

type ImportNode = {
  type?: string;
  source?: { value?: unknown };
};

export function decodeFileUrlPathname(pathname: string) {
  return decodeURIComponent(pathname).replace(/^\/([A-Za-z]:\/)/, '$1');
}

export function normalizeMdxWrapperImportSource(source: string, wrapperPath: string) {
  if (!/^[A-Za-z]:\//.test(wrapperPath)) return source;

  const windowsWrapperPath = wrapperPath.replace(/\//g, '\\');
  const [statement] = fromJs(`import Wrapper from '${windowsWrapperPath}';`, {
    module: true,
  }).body;
  const malformedWrapperImport =
    statement?.type === 'ImportDeclaration' && typeof statement.source.value === 'string'
      ? statement.source.value
      : undefined;

  return source === malformedWrapperImport ? wrapperPath : source;
}

export function recmaNormalizeWindowsMdxWrapperImports(wrapperPath: string) {
  return () => (tree: { body?: ImportNode[] }) => {
    for (const node of tree.body ?? []) {
      if (node.type === 'ImportDeclaration' && typeof node.source?.value === 'string') {
        node.source.value = normalizeMdxWrapperImportSource(node.source.value, wrapperPath);
      }
    }
  };
}
