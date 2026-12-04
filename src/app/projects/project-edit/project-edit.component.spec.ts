import {ComponentFixture, TestBed} from '@angular/core/testing';
import {HttpClientModule} from '@angular/common/http';

import {ProjectEditComponent} from './project-edit.component';
import {ProjectService} from '../../shared/project.service';


describe('ProjectEditComponent', () => {
  let component: ProjectEditComponent;
  let fixture: ComponentFixture<ProjectEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProjectEditComponent, HttpClientModule],
      providers: [ProjectService]
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
