import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';

import {Project} from './project.model';
import {ProjectService} from './project.service';

const url = 'http://localhost/projects';

function project(id: number, task = 'Task ' + id): Project {
  return {id, task, operations: 'Operations', customer: 'Telekommunikation', duration: '3 Monate', technics: 'Angular'};
}

describe('ProjectService', () => {
  let service: ProjectService;
  let http: HttpTestingController;
  let emitted: Project[][];
  let errors: string[];

  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    service = TestBed.inject(ProjectService);
    http = TestBed.inject(HttpTestingController);
    emitted = [];
    errors = [];
    service.projectsChanged.subscribe((projects) => emitted.push(projects));
    service.errorOccurred.subscribe((message) => errors.push(message));
  });

  afterEach(() => http.verify());

  function load(...projects: Project[]) {
    service.getProjects();
    http.expectOne({method: 'GET', url}).flush(projects);
    emitted.length = 0;
  }

  it('should load projects and then serve them from the cache', () => {
    expect(service.getProjects()).toEqual([]);
    http.expectOne({method: 'GET', url}).flush([project(1), project(2)]);

    expect(emitted).toEqual([[project(1), project(2)]]);
    expect(service.getProject(1)).toEqual(project(2));
    expect(service.getProjects()).toEqual([project(1), project(2)]);
    http.expectOne({method: 'GET', url}).flush([]);
  });

  it('should append the project returned by the server', () => {
    load(project(1));

    service.addProject({...project(2), id: null});
    const request = http.expectOne({method: 'POST', url});
    expect(request.request.body).toEqual({...project(2), id: null});
    request.flush(project(2));

    expect(emitted).toEqual([[project(1), project(2)]]);
  });

  it('should replace the updated project', () => {
    load(project(1), project(2));

    service.updateProject(project(2, 'Changed'));
    const request = http.expectOne({method: 'PUT', url: url + '/2'});
    expect(request.request.body).toEqual(project(2, 'Changed'));
    request.flush(project(2, 'Changed'));

    expect(emitted).toEqual([[project(1), project(2, 'Changed')]]);
  });

  it('should remove the deleted project', () => {
    load(project(1), project(2));

    service.deleteProject(0);
    http.expectOne({method: 'DELETE', url: url + '/1'}).flush({});

    expect(emitted).toEqual([[project(2)]]);
  });

  it('should remove the right projects when a second delete starts before the first response', () => {
    load(project(1), project(2), project(3));

    service.deleteProject(0);
    service.deleteProject(1);
    http.expectOne({method: 'DELETE', url: url + '/1'}).flush({});
    http.expectOne({method: 'DELETE', url: url + '/2'}).flush({});

    expect(emitted.at(-1)).toEqual([project(3)]);
  });

  it('should update the right project when the list changes before the response', () => {
    load(project(1), project(2), project(3));

    service.deleteProject(0);
    service.updateProject(project(2, 'Changed'));
    http.expectOne({method: 'DELETE', url: url + '/1'}).flush({});
    http.expectOne({method: 'PUT', url: url + '/2'}).flush(project(2, 'Changed'));

    expect(emitted.at(-1)).toEqual([project(2, 'Changed'), project(3)]);
  });

  it.each([
    ['loading', 'GET', () => service.getProjects()],
    ['adding', 'POST', () => service.addProject(project(3))],
    ['updating', 'PUT', () => service.updateProject(project(1, 'Changed'))],
    ['deleting', 'DELETE', () => service.deleteProject(0)]
  ])('should report an error and keep the projects when %s fails', (_, method, action) => {
    load(project(1));

    action();
    http.expectOne((request) => request.method === method).flush(null, {status: 500, statusText: 'Server Error'});

    expect(errors).toEqual([expect.stringContaining('500')]);
    expect(emitted).toEqual([]);
    expect(service.getProject(0)).toEqual(project(1));
  });
});
