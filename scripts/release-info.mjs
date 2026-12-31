import { execFileSync } from 'node:child_process';

export function releaseSource() {
  const onPages = process.env.CF_PAGES === '1';
  const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const commit = onPages ? process.env.CF_PAGES_COMMIT_SHA : git(['rev-parse', 'HEAD']);
  if (!/^[a-f0-9]{40,64}$/.test(commit ?? '')) throw new Error('Build requires a verified commit SHA.');
  const branch = onPages ? process.env.CF_PAGES_BRANCH : git(['rev-parse', '--abbrev-ref', 'HEAD']);
  const url = onPages ? process.env.CF_PAGES_URL : undefined;
  const configured = process.env.SPREEK_DEPLOY_ENV;
  if (configured && configured !== 'production' && configured !== 'preview') throw new Error('Invalid SPREEK_DEPLOY_ENV.');
  const environment = onPages ? configured ?? 'pages' : 'local';
  return { commit, branch, url, environment };
}
