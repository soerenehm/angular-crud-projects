import { Component, OnChanges, ChangeDetectionStrategy, inject, input, model } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import {ProjectService} from '../../shared/project.service';
import {EditMode} from '../../shared/editmode.model';
import {Project} from '../../shared/project.model';

const emptyProject: Project = {id: null, task: '', operations: '', customer: '', duration: '', technics: ''};

@Component({
    selector: 'app-project-edit',
    templateUrl: './project-edit.component.html',
    styleUrls: ['./project-edit.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule]
})
export class ProjectEditComponent implements OnChanges {
  private projectService = inject(ProjectService);

  projectForm: FormGroup = new FormGroup({
    'id': new FormControl(null),
    'task': new FormControl(null, Validators.required),
    'operations': new FormControl(null, Validators.required),
    'customer': new FormControl(null, Validators.required),
    'duration': new FormControl(null, Validators.required),
    'technics': new FormControl(null, Validators.required),
  });
  selectedProject = input<Project>(null);
  editMode = model(EditMode.Undefined);
  customers = this.projectService.customers;

  ngOnChanges() {
    if (this.editMode() === EditMode.Update) {
      this.initForm(this.selectedProject());
    } else if (this.editMode() === EditMode.Add) {
      this.initForm(emptyProject);
    }
  }

  onCancel() {
    this.projectForm.reset();
    this.editMode.set(EditMode.Undefined);
  }

  onSubmit() {
    const newProject = this.projectForm.value;
    if (this.editMode() === EditMode.Update) {
      this.projectService.updateProject(newProject);
    } else {
      this.projectService.addProject(newProject);
    }
    this.onCancel();
  }

  isEditModeDefined() {
    return (this.editMode() !== EditMode.Undefined);
  }

  private initForm({id, task, operations, customer, duration, technics}: Project): void {
    this.projectForm.setValue({id, task, operations, customer, duration, technics});
  }
}
