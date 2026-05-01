import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { PatientService, Patient } from '../../../../core/services/patient.service';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule],
  template: `
    <p-card class="m-4" *ngIf="patient">
      <ng-template pTemplate="title">
        Detalle del paciente
      </ng-template>
      <ng-template pTemplate="content">
        <div class="grid">
          <div class="col-12 md:col-6 flex flex-column gap-3">
            <div><strong>Tipo de documento:</strong> {{ patient.documentType }}</div>
            <div><strong>Número de documento:</strong> {{ patient.documentNumber }}</div>
            <div><strong>Nombres:</strong> {{ patient.firstName }}</div>
            <div><strong>Apellidos:</strong> {{ patient.lastName }}</div>
            <div><strong>Fecha de nacimiento:</strong> {{ patient.birthDate | date:'dd/MM/yyyy' }}</div>
            <div><strong>Teléfono:</strong> {{ patient.phoneNumber || '-' }}</div>
            <div><strong>Email:</strong> {{ patient.email || '-' }}</div>
            <div><strong>Fecha de creación:</strong> {{ patient.createdAt | date:'dd/MM/yyyy HH:mm' }}</div>
          </div>
        </div>
        <div class="flex gap-2 mt-4">
          <p-button label="Editar" icon="pi pi-pencil" severity="warn"
            (onClick)="edit()" />
          <p-button label="Volver" icon="pi pi-arrow-left" severity="secondary"
            (onClick)="back()" />
        </div>
      </ng-template>
    </p-card>
  `
})

export class PatientDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private patientService = inject(PatientService);

  patient?: Patient;

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.patientService.getById(id).subscribe(p => this.patient = p);
  }

  edit() { this.router.navigate(['/patients', this.patient?.patientId, 'edit']); }
  back() { this.router.navigate(['/patients']); }
}
