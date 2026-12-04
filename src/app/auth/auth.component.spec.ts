import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {HttpClientModule} from '@angular/common/http';

import {AuthService} from './auth.service';
import {AuthComponent} from './auth.component';

describe('AuthComponent', () => {
  let component: AuthComponent;
  let fixture: ComponentFixture<AuthComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AuthComponent, HttpClientModule],
      providers: [AuthService]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AuthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
