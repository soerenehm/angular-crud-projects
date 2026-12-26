import type {Config} from 'jest';

const config: Config = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['./setup-jest.ts'],

  // jest-preset-angular's environment uses the project's jsdom, not the older one bundled with jest-environment-jsdom
  testEnvironment: 'jest-preset-angular/environments/jest-jsdom-env',

  clearMocks: true,
  collectCoverage: true,
  coverageProvider: 'v8',
};

export default config;
