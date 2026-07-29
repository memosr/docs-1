export const docsSiteUrl = 'https://docs.navalabs.ai';

export function resolveDocsBaseUrl(environment = {}) {
  const isPreviewDeployment = environment.CONTEXT === 'deploy-preview'
    || environment.CONTEXT === 'branch-deploy';
  if (!isPreviewDeployment) return docsSiteUrl;

  try {
    const deployUrl = new URL(environment.DEPLOY_PRIME_URL);
    const isOriginOnly = deployUrl.pathname === '/'
      && deployUrl.search === ''
      && deployUrl.hash === '';

    if (deployUrl.protocol !== 'https:' || !isOriginOnly) return docsSiteUrl;
    return deployUrl.origin;
  } catch {
    return docsSiteUrl;
  }
}
