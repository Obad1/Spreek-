export function releaseSource(): {
  commit: string;
  branch: string | undefined;
  url: string | undefined;
  environment: 'local' | 'pages' | 'preview' | 'production';
};
