import type { MiddlewareHandler } from 'hono';

const linkTagPattern = /<link\b[^>]*>/gi;
const preloadRelPattern = /\brel\s*=\s*(["'])preload\1/i;
const stylesheetAsPattern = /\bas\s*=\s*(["'])stylesheet\1/i;
const rscStylesheetHintPattern = /(:HL\[[^\r\n]*?,\\?")stylesheet(\\?"\])/g;

export function normalizeStylePreloads(html: string) {
  return html
    .replace(linkTagPattern, (linkTag) => {
      if (!preloadRelPattern.test(linkTag)) return linkTag;
      return linkTag.replace(stylesheetAsPattern, (_attribute, quote: string) => {
        return `as=${quote}style${quote}`;
      });
    })
    .replace(rscStylesheetHintPattern, '$1style$2');
}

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
