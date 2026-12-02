export interface SkillSwapConfig {
  githubPatToken: string;
  githubUsername: string;
  firebaseToken: string;
  githubRepoId: string;
  renderServerUrl?: string;
  renderUploaderUrl?: string;
}

export interface PrivateCourseStorageConfig {
  githubOwner: string;
  thumbnailsRepo: string;
  thumbnailsBranch?: string;
  thumbnailsFolder?: string;
  privateCourseRepo: string;
  releaseTagPrefix: string;
  vercelApiBaseUrl?: string;
  vercelTokenEnvName: string;
  githubPatPlaceholder: string;
  firebaseProjectId?: string;
  firestoreDatabaseId?: string;
}

let activeConfig: SkillSwapConfig = {
  githubPatToken: 'YOUR_GITHUB_PAT_TOKEN',
  githubUsername: 'YOUR_GITHUB_USERNAME',
  firebaseToken: 'YOUR_FIREBASE_TOKEN',
  githubRepoId: 'YOUR_GITHUB_REPO_ID',
};

let activePrivateCourseConfig: PrivateCourseStorageConfig = {
  githubOwner: 'YOUR_GITHUB_OWNER',
  thumbnailsRepo: 'Skillswpa',
  thumbnailsBranch: 'main',
  thumbnailsFolder: 'thumbnails',
  privateCourseRepo: 'YOUR_PRIVATE_COURSE_REPO',
  releaseTagPrefix: 'course-',
  vercelApiBaseUrl: '',
  vercelTokenEnvName: 'GITHUB_TOKEN',
  githubPatPlaceholder: 'YOUR_GITHUB_TOKEN',
  firebaseProjectId: 'YOUR_FIREBASE_PROJECT_ID',
  firestoreDatabaseId: 'YOUR_FIRESTORE_DATABASE_ID',
};

export function registerSkillSwapConfig(config: SkillSwapConfig): void {
  activeConfig = config;
}

export function getSkillSwapConfig(): SkillSwapConfig {
  return activeConfig;
}

export function registerPrivateCourseConfig(config: PrivateCourseStorageConfig): void {
  // Never keep any live PAT value in frontend memory even if edited in placeholders
  activePrivateCourseConfig = {
    ...config,
    githubPatPlaceholder: 'YOUR_GITHUB_TOKEN',
  };
}

export function getPrivateCourseConfig(): PrivateCourseStorageConfig {
  return activePrivateCourseConfig;
}

export function isConfiguredValue(val: string | undefined): val is string {
  return Boolean(val && val.trim().length > 0 && !val.trim().startsWith('YOUR_'));
}
