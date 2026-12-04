import {ComponentFixture} from '@angular/core/testing';
import {TestRequest} from '@angular/common/http/testing';

/** Answers a request and waits until the view has updated on its own. */
export async function respond(fixture: ComponentFixture<unknown>, request: TestRequest, ...response: Parameters<TestRequest['flush']>) {
  request.flush(...response);
  await fixture.whenStable();
}
