import { getTestBed } from '@angular/core/testing';
import { setupZonelessTestEnv } from 'jest-preset-angular/setup-env/zoneless';

// `ng test` (@angular-builders/jest) has already initialized the environment, plain `jest` has not.
if (!getTestBed().platform) {
  setupZonelessTestEnv();
}
