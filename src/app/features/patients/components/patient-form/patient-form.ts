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
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.scss'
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
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Paciente creado correctamente.'
            });
            setTimeout(() => this.router.navigate(['/patients']), 1000);
          },
          error: (err) => {
            this.loading = false;
            if (err.status === 409) {
              this.messageService.add({
                severity: 'error',
                summary: 'Documento duplicado',
                detail: err.error?.message || 'Ya existe un paciente con ese tipo y número de documento.',
                life: 6000
              });
            }
          }
        });
    }
  }

  cancel() { this.router.navigate(['/patients']); }
}
