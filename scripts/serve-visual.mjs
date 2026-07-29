import { cp } from 'node:fs/promises';

process.env.HOST = '127.0.0.1';
process.env.PORT = '4175';

await cp(new URL('../build/public/', import.meta.url), new URL('../build/', import.meta.url), {
  recursive: true,
});

await import('../build/preview.js');
