import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';

import {ProjectService} from '../../shared/project.service';
import {Project} from '../../shared/project.model';
import {EditMode} from '../../shared/editmode.model';
import { ProjectEditComponent } from '../project-edit/project-edit.component';

@Component({
    selector: 'app-project-list',
    templateUrl: './project-list.component.html',
    styleUrls: ['./project-list.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ProjectEditComponent]
})
export class ProjectListComponent {
  private projectService = inject(ProjectService);

  projects = this.projectService.projects;
  errorMessage = this.projectService.errorMessage;
  editMode = signal(EditMode.Undefined);
  selectedProject = signal<Project>(null);

  constructor() {
    this.projectService.clearError();
    this.projectService.loadProjects();
  }

  onEdit(project: Project) {
    this.editMode.set(EditMode.Update);
    this.selectedProject.set(project);
  }

  onDelete(project: Project) {
    this.projectService.deleteProject(project.id);
    this.editMode.set(EditMode.Undefined);
  }

  onNew() {
    this.editMode.set(EditMode.Add);
  }

  onClearErrorMessage() {
    this.projectService.clearError();
  }
}
