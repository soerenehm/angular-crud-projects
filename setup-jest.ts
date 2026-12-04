import { getTestBed } from '@angular/core/testing';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

// `ng test` (@angular-builders/jest) has already initialized the environment, plain `jest` has not.
if (!getTestBed().platform) {
  setupZoneTestEnv();
}
