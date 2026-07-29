import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';

const moduleUrl = new URL('./site-url.mjs', import.meta.url);

test('uses the Netlify origin only for deploy previews', async () => {
  await assert.doesNotReject(
    access(moduleUrl),
    'expected the deployment URL resolver to exist',
  );

  const { docsSiteUrl, resolveDocsBaseUrl } = await import(moduleUrl);
  const previewUrl = 'https://deploy-preview-6--nava-docs.netlify.app';

  assert.equal(docsSiteUrl, 'https://docs.navalabs.ai');
  assert.equal(
    resolveDocsBaseUrl({
      CONTEXT: 'deploy-preview',
      DEPLOY_PRIME_URL: previewUrl,
    }),
    previewUrl,
  );
  assert.equal(
    resolveDocsBaseUrl({
      CONTEXT: 'production',
      DEPLOY_PRIME_URL: 'https://main--nava-docs.netlify.app',
    }),
    docsSiteUrl,
  );
  assert.equal(
    resolveDocsBaseUrl({
      CONTEXT: 'branch-deploy',
      DEPLOY_PRIME_URL: 'https://docs-redesign--nava-docs.netlify.app',
    }),
    'https://docs-redesign--nava-docs.netlify.app',
  );
});

test('rejects malformed or insecure preview origins', async () => {
  await assert.doesNotReject(
    access(moduleUrl),
    'expected the deployment URL resolver to exist',
  );

  const { docsSiteUrl, resolveDocsBaseUrl } = await import(moduleUrl);

  for (const deployUrl of [
    undefined,
    '',
    'not-a-url',
    'http://deploy-preview-6--nava-docs.netlify.app',
    'https://deploy-preview-6--nava-docs.netlify.app/path',
  ]) {
    assert.equal(
      resolveDocsBaseUrl({
        CONTEXT: 'deploy-preview',
        DEPLOY_PRIME_URL: deployUrl,
      }),
      docsSiteUrl,
    );
  }
});
