/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}

const isGithubActions = process.env.GITHUB_PAGE_BUILD || false;

if (isGithubActions) {
  // nextConfig.output = 'export';
  const repo = process.env.GITHUB_REPOSITORY.replace(/.*?\//, '');
  nextConfig.assetPrefix = `/${repo}/`;
  nextConfig.basePath = `/${repo}`;
  nextConfig.env = {
    ROUTE_PREFIX: `/${repo}`,
  };

  const {
    env: { VERCEL_TOKEN, ...envs },
    ...conf
  } = nextConfig;

  console.log('next config is:', { ...conf, env: { ...envs } });
}

export default nextConfig
