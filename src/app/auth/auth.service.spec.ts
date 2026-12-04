import {TestBed} from '@angular/core/testing';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {Router} from '@angular/router';

import {AuthService} from './auth.service';
import {User} from './user.model';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{provide: Router, useValue: {navigateByUrl: jest.fn()}}]
    });
    service = TestBed.inject(AuthService);
  });

  it('should no longer be authorized after logout', () => {
    let authorized: boolean;
    service.userChangedLast.next(new User(1, 'user@example.com', ''));
    service.isAuthorized().subscribe((value) => authorized = value);
    expect(authorized).toBe(true);

    service.logout();

    expect(authorized).toBe(false);
  });
});
