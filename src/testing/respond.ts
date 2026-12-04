import {NgZone} from '@angular/core';
import {ComponentFixture} from '@angular/core/testing';
import {TestRequest} from '@angular/common/http/testing';

/**
 * Answers a request the way a real backend does: inside the Angular zone, so that the view updates on its own.
 * `flush()` alone runs outside the zone and would not trigger change detection.
 */
export async function respond(fixture: ComponentFixture<unknown>, request: TestRequest, ...response: Parameters<TestRequest['flush']>) {
  fixture.debugElement.injector.get(NgZone).run(() => request.flush(...response));
  await fixture.whenStable();
}
