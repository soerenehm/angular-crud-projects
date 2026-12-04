import { Injectable, inject } from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Subject} from 'rxjs';

import {Project} from './project.model';


@Injectable({providedIn: 'root'})
export class ProjectService {
  private httpClient = inject(HttpClient);

  private customers = ['Online-Versandhandel', 'Partnervermittlung', 'Telekommunikation'];
  private projects: Project[] = [];

  projectsChanged = new Subject<Project[]>();
  errorOccurred = new Subject<any>();

  httpOptions = {
    headers: new HttpHeaders({'Content-Type': 'application/json'})
  };

  getCustomers(): string[] {
    return this.customers.slice();
  }

  getProjects(): Project[] {
    const url = 'http://localhost/projects';

    this.httpClient.get<Project[]>(url, this.httpOptions).subscribe({
      next: (responseData: Project[]) => {
        this.projects = responseData;
        this.projectsChanged.next(this.projects.slice());
      },
      error: (err: any) => {
        this.handleError(err);
      }
    });
    return this.projects.slice();
  }

  getProject(index: number): Project {
    return this.projects[index];
  }

  deleteProject(index: number): void {
    const id = this.projects[index].id;
    const url = 'http://localhost/projects/' + id;

    this.httpClient.delete<object>(url, this.httpOptions).subscribe({
      next: () => {
        this.projects = this.projects.filter((project) => project.id !== id);
        this.projectsChanged.next(this.projects.slice());
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  updateProject(project: Project): void {
    const url = 'http://localhost/projects/' + project.id;

    this.httpClient.put<Project>(url, project, this.httpOptions).subscribe({
      next: (responseData: Project) => {
        this.projects = this.projects.map((current) => current.id === project.id ? responseData : current);
        this.projectsChanged.next(this.projects.slice());
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  addProject(project: Project): void {
    const url = 'http://localhost/projects';

    this.httpClient.post<Project>(url, project, this.httpOptions).subscribe({
      next: (responseData: Project) => {
        this.projects.push(responseData);
        this.projectsChanged.next(this.projects.slice());
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  handleError(err: any): void {
    this.errorOccurred.next(err.message);
  }
}
