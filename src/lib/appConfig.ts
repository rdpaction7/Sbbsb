export interface SkillSwapConfig {
  githubPatToken: string;
  githubUsername: string;
  firebaseToken: string;
  githubRepoId: string;
  renderServerUrl?: string;
  renderUploaderUrl?: string;
}

let activeConfig: SkillSwapConfig = {
  githubPatToken: 'YOUR_GITHUB_PAT_TOKEN',
  githubUsername: 'YOUR_GITHUB_USERNAME',
  firebaseToken: 'YOUR_FIREBASE_TOKEN',
  githubRepoId: 'YOUR_GITHUB_REPO_ID',
};

export function registerSkillSwapConfig(config: SkillSwapConfig): void {
  activeConfig = config;
}

export function getSkillSwapConfig(): SkillSwapConfig {
  return activeConfig;
}

export function isConfiguredValue(val: string | undefined): val is string {
  return Boolean(val && val.trim().length > 0 && !val.trim().startsWith('YOUR_'));
}
