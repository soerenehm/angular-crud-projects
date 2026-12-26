import {TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';

import {appRoutes} from './app.routes';
import {HomeComponent} from './core/home/home.component';

describe('appRoutes', () => {
  it('should lead unknown addresses to the home page', async () => {
    TestBed.configureTestingModule({providers: [provideRouter(appRoutes)]});
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/unknown/page', HomeComponent);

    expect(TestBed.inject(Router).url).toBe('/');
  });
});
