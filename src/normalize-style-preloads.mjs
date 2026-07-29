const linkTagPattern = /<link\b[^>]*>/gi;
const preloadRelPattern = /\brel\s*=\s*(["'])preload\1/i;
const stylesheetAsPattern = /\bas\s*=\s*(["'])stylesheet\1/i;
const rscStylesheetHintPattern = /(:HL\[[^\r\n]*?,\\?")stylesheet(\\?"\])/g;

export function normalizeStylePreloads(html) {
  return html
    .replace(linkTagPattern, (linkTag) => {
      if (!preloadRelPattern.test(linkTag)) return linkTag;
      return linkTag.replace(stylesheetAsPattern, (_attribute, quote) => {
        return `as=${quote}style${quote}`;
      });
    })
    .replace(rscStylesheetHintPattern, '$1style$2');
}
