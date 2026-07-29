import type { MiddlewareHandler } from 'hono';

import { normalizeStylePreloads } from '../normalize-style-preloads.mjs';

export { normalizeStylePreloads } from '../normalize-style-preloads.mjs';

const normalizeStylePreloadsMiddleware = (): MiddlewareHandler => {
  return async (context, next) => {
    await next();

    if (process.env.NODE_ENV === 'production') return;

    const response = context.res;
    if (!response.headers.get('content-type')?.toLowerCase().includes('text/html')) return;

    const html = await response.text();
    const headers = new Headers(response.headers);
    headers.delete('content-length');
    context.res = new Response(normalizeStylePreloads(html), {
      headers,
      status: response.status,
      statusText: response.statusText,
    });
  };
};

export default normalizeStylePreloadsMiddleware;
