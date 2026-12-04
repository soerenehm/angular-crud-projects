import { Injectable, inject, signal } from '@angular/core';
import {HttpClient, HttpErrorResponse, HttpHeaders} from '@angular/common/http';

import {httpErrorMessage} from './http-error-message';
import {NewProject, Project} from './project.model';

const url = 'http://localhost/projects';

@Injectable({providedIn: 'root'})
export class ProjectService {
  private httpClient = inject(HttpClient);

  private projectsState = signal<readonly Project[]>([]);
  private errorState = signal<string | null>(null);

  readonly customers = ['Online-Versandhandel', 'Partnervermittlung', 'Telekommunikation'];
  readonly projects = this.projectsState.asReadonly();
  readonly errorMessage = this.errorState.asReadonly();

  private httpOptions = {
    headers: new HttpHeaders({'Content-Type': 'application/json'})
  };

  loadProjects(): void {
    this.httpClient.get<Project[]>(url, this.httpOptions).subscribe({
      next: (projects) => this.projectsState.set(projects),
      error: (err) => this.handleError(err)
    });
  }

  deleteProject(id: number): void {
    this.httpClient.delete<object>(url + '/' + id, this.httpOptions).subscribe({
      next: () => this.projectsState.update((projects) => projects.filter((project) => project.id !== id)),
      error: (err) => this.handleError(err)
    });
  }

  updateProject(project: Project): void {
    this.httpClient.put<Project>(url + '/' + project.id, project, this.httpOptions).subscribe({
      next: (updated) => this.projectsState.update(
        (projects) => projects.map((current) => current.id === project.id ? updated : current)),
      error: (err) => this.handleError(err)
    });
  }

  addProject(project: NewProject): void {
    this.httpClient.post<Project>(url, project, this.httpOptions).subscribe({
      next: (added) => this.projectsState.update((projects) => [...projects, added]),
      error: (err) => this.handleError(err)
    });
  }

  clearError(): void {
    this.errorState.set(null);
  }

  private handleError(err: HttpErrorResponse): void {
    this.errorState.set(httpErrorMessage(err));
  }
}
