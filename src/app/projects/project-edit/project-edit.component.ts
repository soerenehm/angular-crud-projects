import { Component, OnChanges, computed, inject, input, model, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

import {ProjectService} from '../../shared/project.service';
import {EditMode} from '../../shared/editmode.model';
import {Project} from '../../shared/project.model';

const emptyProject = {task: '', operations: '', customer: '', duration: '', technics: ''};

@Component({
    selector: 'app-project-edit',
    templateUrl: './project-edit.component.html',
    styleUrls: ['./project-edit.component.css'],
    imports: [FormField, FormRoot]
})
export class ProjectEditComponent implements OnChanges {
  private projectService = inject(ProjectService);

  projectForm = form(signal(emptyProject), (path) => {
    required(path.task);
    required(path.operations);
    required(path.customer);
    required(path.duration);
    required(path.technics);
  }, {submission: {action: async () => this.onSubmit()}});
  selectedProject = input<Project | null>(null);
  editMode = model<EditMode>(EditMode.Undefined);
  submitLabel = computed(() => this.editMode() === EditMode.Add ? 'Anlegen' : 'Speichern');
  customers = this.projectService.customers;

  ngOnChanges() {
    const project = this.selectedProject();
    if (this.editMode() === EditMode.Update && project) {
      const {task, operations, customer, duration, technics} = project;
      this.projectForm().reset({task, operations, customer, duration, technics});
    } else if (this.editMode() === EditMode.Add) {
      this.projectForm().reset(emptyProject);
    }
  }

  onCancel() {
    this.projectForm().reset(emptyProject);
    this.editMode.set(EditMode.Undefined);
  }

  onSubmit() {
    const values = this.projectForm().value();
    const project = this.selectedProject();
    if (this.editMode() === EditMode.Update && project) {
      this.projectService.updateProject({...values, id: project.id});
    } else {
      this.projectService.addProject({...values, id: null});
    }
    this.onCancel();
  }

  isEditModeDefined() {
    return (this.editMode() !== EditMode.Undefined);
  }
}
