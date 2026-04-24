/**
 * Nava Brand — Custom Prism dark theme
 * Black background, brand red for keywords, emerald for strings,
 * amber for numbers, cool slate for comments.
 */
import type { PrismTheme } from 'prism-react-renderer';

const theme: PrismTheme = {
  plain: {
    color: '#ffffff',
    backgroundColor: '#000000',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontStyle: 'italic' as const,
      },
    },
    {
      types: ['punctuation'],
      style: {
        color: 'rgba(255, 255, 255, 0.65)',
      },
    },
    {
      types: ['property', 'tag', 'boolean', 'number', 'constant', 'symbol'],
      style: {
        color: '#F5A623', // brand warning/amber
      },
    },
    {
      types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'],
      style: {
        color: '#34D399', // brand success/emerald
      },
    },
    {
      types: ['operator', 'entity', 'url'],
      style: {
        color: 'rgba(255, 255, 255, 0.65)',
      },
    },
    {
      types: ['atrule', 'attr-value', 'keyword'],
      style: {
        color: '#FF6B6B', // brand red light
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
        color: '#CBD5E1', // brand info light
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
