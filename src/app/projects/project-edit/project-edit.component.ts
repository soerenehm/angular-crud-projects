import { Component, OnChanges, computed, inject, input, model } from '@angular/core';
import { NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

import {ProjectService} from '../../shared/project.service';
import {EditMode} from '../../shared/editmode.model';
import {Project} from '../../shared/project.model';

@Component({
    selector: 'app-project-edit',
    templateUrl: './project-edit.component.html',
    styleUrls: ['./project-edit.component.css'],
    imports: [ReactiveFormsModule]
})
export class ProjectEditComponent implements OnChanges {
  private projectService = inject(ProjectService);

  projectForm = inject(NonNullableFormBuilder).group({
    task: ['', Validators.required],
    operations: ['', Validators.required],
    customer: ['', Validators.required],
    duration: ['', Validators.required],
    technics: ['', Validators.required],
  });
  selectedProject = input<Project | null>(null);
  editMode = model<EditMode>(EditMode.Undefined);
  submitLabel = computed(() => this.editMode() === EditMode.Add ? 'Hinzufügen' : 'Speichern');
  customers = this.projectService.customers;

  ngOnChanges() {
    const project = this.selectedProject();
    if (this.editMode() === EditMode.Update && project) {
      this.projectForm.reset(project);
    } else if (this.editMode() === EditMode.Add) {
      this.projectForm.reset();
    }
  }

  onCancel() {
    this.projectForm.reset();
    this.editMode.set(EditMode.Undefined);
  }

  onSubmit() {
    const values = this.projectForm.getRawValue();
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
