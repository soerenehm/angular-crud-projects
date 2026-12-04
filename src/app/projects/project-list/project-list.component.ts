import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import {Subscription} from 'rxjs';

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
export class ProjectListComponent implements OnInit, OnDestroy {
  private projectService = inject(ProjectService);

  projects: Project[];
  editMode: EditMode = EditMode.Undefined;
  projectsSubscription: Subscription;
  errorSubscription: Subscription;
  selectedIndex: number;
  errorMessage: string = null;

  ngOnInit() {
    this.projects = this.projectService.getProjects();
    this.projectsSubscription = this.projectService.projectsChanged.subscribe((projects: Project[]) => this.projects = projects);
    this.errorSubscription = this.projectService.errorOccurred.subscribe((err: any) => this.errorMessage = err);
  }

  onEdit(index: number) {
    this.editMode = EditMode.Update;
    this.selectedIndex = index;
  }

  onDelete(index: number) {
    this.projectService.deleteProject(index);
    this.editMode = EditMode.Undefined;
  }

  onNew() {
    this.editMode = EditMode.Add;
  }

  onClearErrorMessage() {
    this.errorMessage = null;
  }

  ngOnDestroy() {
    this.projectsSubscription.unsubscribe();
    this.errorSubscription.unsubscribe();
  }
}
