/**
 * Nava Brand — Custom Prism light theme
 * White background, brand red for keywords, dark emerald for strings.
 */
import type { PrismTheme } from 'prism-react-renderer';

const theme: PrismTheme = {
  plain: {
    color: '#000000',
    backgroundColor: '#f8fafc',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: {
        color: '#6b7280',
        fontStyle: 'italic' as const,
      },
    },
    {
      types: ['punctuation'],
      style: {
        color: '#374151',
      },
    },
    {
      types: ['property', 'tag', 'boolean', 'number', 'constant', 'symbol'],
      style: {
        color: '#7C4A00', // brand warning dark
      },
    },
    {
      types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'],
      style: {
        color: '#065F46', // brand success dark
      },
    },
    {
      types: ['operator', 'entity', 'url'],
      style: {
        color: '#374151',
      },
    },
    {
      types: ['atrule', 'attr-value', 'keyword'],
      style: {
        color: '#CF0500', // brand red darkest
      },
    },
    {
      types: ['function', 'class-name'],
      style: {
        color: '#FE0600', // brand red primary
        fontWeight: 'bold',
      },
    },
    {
      types: ['regex', 'important', 'variable'],
      style: {
        color: '#334155', // brand info dark
      },
    },
    {
      types: ['deleted'],
      style: {
        color: '#FE0600',
      },
    },
  ],
};

export default theme;
