import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';

import {respond} from '../../../testing/respond';
import {Project} from '../../shared/project.model';
import {ProjectListComponent} from './project-list.component';

const url = 'http://localhost/projects';

function project(id: number, task = 'Task ' + id): Project {
  return {id, task, operations: 'Operations', customer: 'Telekommunikation', duration: '3 Monate', technics: 'Angular'};
}

/** Covers the list together with the embedded edit form and the real service; only HTTP is mocked. */
describe('ProjectListComponent', () => {
  let fixture: ComponentFixture<ProjectListComponent>;
  let page: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProjectListComponent);
    page = fixture.nativeElement;
    await respond(fixture, http.expectOne({method: 'GET', url}), [project(1), project(2)]);
  });

  afterEach(() => http.verify());

  function tasks() {
    return Array.from(page.querySelectorAll('tbody tr')).map((row) => row.querySelector('td')!.textContent);
  }

  function field(id: string) {
    return page.querySelector<HTMLInputElement>('#' + id)!;
  }

  function formVisible() {
    return !page.querySelector<HTMLElement>('app-project-edit > div')!.hidden;
  }

  async function click(text: string, root: Element = page) {
    Array.from(root.querySelectorAll('button')).find((element) => element.textContent.trim() === text)!.click();
    await fixture.whenStable();
  }

  async function clickInRow(index: number, text: string) {
    await click(text, page.querySelectorAll('tbody tr')[index]);
  }

  async function enter(values: Record<string, string>) {
    for (const [id, value] of Object.entries(values)) {
      field(id).value = value;
      field(id).dispatchEvent(new Event(id === 'customer' ? 'change' : 'input'));
    }
    await fixture.whenStable();
  }

  it('should show the loaded projects and hide the form', () => {
    expect(tasks()).toEqual(['Task 1', 'Task 2']);
    expect(page.querySelector('tbody tr')!.textContent).toContain('Telekommunikation');
    expect(formVisible()).toBe(false);
  });

  it('should add a project', async () => {
    await click('Neu');
    expect(formVisible()).toBe(true);
    expect(page.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);

    await enter({task: 'Task 3', operations: 'Operations', customer: 'Telekommunikation', duration: '3 Monate', technis: 'Angular'});
    await click('Hinzufügen');
    const request = http.expectOne({method: 'POST', url});
    expect(request.request.body).toEqual({...project(3), id: null});
    await respond(fixture, request, project(3));

    expect(tasks()).toEqual(['Task 1', 'Task 2', 'Task 3']);
    expect(formVisible()).toBe(false);
  });

  it('should fill the form with the selected project and update it', async () => {
    await clickInRow(0, 'Bearbeiten');
    expect(field('task').value).toBe('Task 1');

    await clickInRow(1, 'Bearbeiten');
    expect(field('task').value).toBe('Task 2');
    expect(field('customer').value).toBe('Telekommunikation');

    await enter({task: 'Changed'});
    await click('Speichern');
    const request = http.expectOne({method: 'PUT', url: url + '/2'});
    expect(request.request.body).toEqual(project(2, 'Changed'));
    await respond(fixture, request, project(2, 'Changed'));

    expect(tasks()).toEqual(['Task 1', 'Changed']);
    expect(formVisible()).toBe(false);
  });

  it('should discard changes on cancel', async () => {
    await clickInRow(0, 'Bearbeiten');
    await enter({task: 'Changed'});
    await click('Abbrechen');

    expect(formVisible()).toBe(false);
    expect(tasks()).toEqual(['Task 1', 'Task 2']);

    await clickInRow(0, 'Bearbeiten');
    expect(field('task').value).toBe('Task 1');
  });

  it('should start with an empty form after editing', async () => {
    await clickInRow(0, 'Bearbeiten');
    await click('Neu');

    expect(field('task').value).toBe('');
  });

  it('should delete a project and close the form', async () => {
    await clickInRow(0, 'Bearbeiten');
    await clickInRow(0, 'Löschen');
    await respond(fixture, http.expectOne({method: 'DELETE', url: url + '/1'}), {});

    expect(tasks()).toEqual(['Task 2']);
    expect(formVisible()).toBe(false);
  });

  it('should show a server error that can be cleared', async () => {
    await clickInRow(0, 'Löschen');
    await respond(fixture, http.expectOne({method: 'DELETE', url: url + '/1'}), null, {status: 500, statusText: 'Server Error'});

    expect(tasks()).toEqual(['Task 1', 'Task 2']);
    expect(page.querySelector('.alert-danger')!.textContent).toContain('500');

    await click('Schließen');
    expect(page.querySelector('.alert-danger')).toBeNull();
  });
});
