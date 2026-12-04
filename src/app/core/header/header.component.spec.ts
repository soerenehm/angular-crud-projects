import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';

import {HttpClientModule} from '@angular/common/http';
import {provideRouter} from '@angular/router';
import {AuthService} from '../../auth/auth.service';

import {HeaderComponent} from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HeaderComponent, HttpClientModule],
      providers: [AuthService, provideRouter([])]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
