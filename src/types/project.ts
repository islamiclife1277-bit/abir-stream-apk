export type FileLanguage = 'kotlin' | 'gradle' | 'xml' | 'yaml' | 'properties' | 'text';

export type FileGroup = 'Root Gradle' | 'App Module' | 'Resources' | 'GitHub Actions';

export type MatchMode = 'host' | 'substring';

export interface ProjectConfig {
  appName: string;
  targetUrl: string;
  packageName: string;
  allowedDomain: string;
  matchMode: MatchMode;
  compileSdk: number;
  targetSdk: number;
  minSdk: number;
  versionCode: number;
  versionName: string;
  hardwareAccelerated: boolean;
  usesCleartextTraffic: boolean;
  blockPopups: boolean;
  fullscreenLandscapeVideo: boolean;
  artifactName: string;
}

export interface GeneratedFile {
  path: string;
  name: string;
  group: FileGroup;
  language: FileLanguage;
  summary: string;
  content: string;
  isPrimaryDeliverable?: boolean;
}

export const DEFAULT_CONFIG: ProjectConfig = {
  appName: 'CineStream',
  targetUrl: 'https://abir-stream.vercel.app/',
  packageName: 'com.cinestream.app',
  allowedDomain: 'vercel.app',
  matchMode: 'host',
  compileSdk: 34,
  targetSdk: 34,
  minSdk: 24,
  versionCode: 1,
  versionName: '1.0.0',
  hardwareAccelerated: true,
  usesCleartextTraffic: true,
  blockPopups: true,
  fullscreenLandscapeVideo: true,
  artifactName: 'CineStream-debug-apk',
};
