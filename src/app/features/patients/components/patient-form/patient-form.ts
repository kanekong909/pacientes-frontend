import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { PatientService } from '../../../../core/services/patient.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule,
    SelectModule, DatePickerModule, CardModule, ToastModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <p-card class="m-4">
      <ng-template pTemplate="title">{{ isEdit ? 'Editar paciente' : 'Nuevo paciente' }}</ng-template>
      <ng-template pTemplate="content">
        <form [formGroup]="form" class="flex flex-column gap-3">

          <div class="flex flex-column gap-1">
            <label>Tipo de documento *</label>
            <p-select formControlName="documentType" [options]="docTypes"
              placeholder="Selecciona tipo" [disabled]="isEdit" />
            <small class="text-red-500" *ngIf="form.get('documentType')?.invalid && form.get('documentType')?.touched">
              Campo requerido
            </small>
          </div>

          <div class="flex flex-column gap-1">
            <label>Número de documento *</label>
            <input pInputText formControlName="documentNumber" placeholder="Número de documento" [readonly]="isEdit" />
            <small class="text-red-500" *ngIf="form.get('documentNumber')?.invalid && form.get('documentNumber')?.touched">
              Campo requerido
            </small>
          </div>

          <div class="flex flex-column gap-1">
            <label>Nombres *</label>
            <input pInputText formControlName="firstName" placeholder="Nombres" />
            <small class="text-red-500" *ngIf="form.get('firstName')?.invalid && form.get('firstName')?.touched">
              Campo requerido
            </small>
          </div>

          <div class="flex flex-column gap-1">
            <label>Apellidos *</label>
            <input pInputText formControlName="lastName" placeholder="Apellidos" />
            <small class="text-red-500" *ngIf="form.get('lastName')?.invalid && form.get('lastName')?.touched">
              Campo requerido
            </small>
          </div>

          <div class="flex flex-column gap-1">
            <label>Fecha de nacimiento *</label>
            <p-datepicker formControlName="birthDate" dateFormat="yy-mm-dd" [showIcon]="true" />
            <small class="text-red-500" *ngIf="form.get('birthDate')?.invalid && form.get('birthDate')?.touched">
              Campo requerido
            </small>
          </div>

          <div class="flex flex-column gap-1">
            <label>Teléfono</label>
            <input pInputText formControlName="phoneNumber" placeholder="Teléfono" />
          </div>

          <div class="flex flex-column gap-1">
            <label>Email</label>
            <input pInputText formControlName="email" placeholder="Email" type="email" />
            <small class="text-red-500" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
              Email inválido
            </small>
          </div>

          <div class="flex gap-2 mt-3">
            <p-button [label]="isEdit ? 'Guardar cambios' : 'Crear paciente'"
              icon="pi pi-save" [loading]="loading" [disabled]="form.invalid"
              (onClick)="submit()" />
            <p-button label="Cancelar" icon="pi pi-times" severity="secondary"
              (onClick)="cancel()" />
          </div>

        </form>
      </ng-template>
    </p-card>
  `
})
export class PatientFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private patientService = inject(PatientService);
  private messageService = inject(MessageService);

  form!: FormGroup;
  isEdit = false;
  loading = false;
  patientId?: number;

  docTypes = ['CC', 'TI', 'CE', 'PP', 'NIT'];

  ngOnInit() {
    this.form = this.fb.group({
      documentType: ['', Validators.required],
      documentNumber: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      birthDate: [null, Validators.required],
      phoneNumber: [''],
      email: ['', Validators.email]
    });

    this.patientId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.patientId) {
      this.isEdit = true;
      this.patientService.getById(this.patientId).subscribe(p => {
        this.form.patchValue({
          ...p,
          birthDate: new Date(p.birthDate)
        });
      });
    }
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;

    const value = this.form.value;
    const birthDate = value.birthDate instanceof Date
      ? value.birthDate.toISOString().split('T')[0]
      : value.birthDate;

    const payload = { ...value, birthDate };

    if (this.isEdit) {
      this.patientService.update(this.patientId!, payload).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Paciente actualizado.' });
          setTimeout(() => this.router.navigate(['/patients']), 1000);
        },
        error: () => { this.loading = false; }
      });
    } else {
      this.patientService.create(payload).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Paciente creado.' });
          setTimeout(() => this.router.navigate(['/patients']), 1000);
        },
        error: () => { this.loading = false; }
      });
    }
  }

  cancel() { this.router.navigate(['/patients']); }
}
