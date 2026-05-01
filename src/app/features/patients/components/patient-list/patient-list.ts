import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { PatientService, Patient, PagedResult } from '../../../../core/services/patient.service';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule,
    InputTextModule, ConfirmDialogModule, ToastModule, CardModule
  ],
  providers: [ConfirmationService, MessageService],
template: `
    <p-toast />
    <p-confirmDialog />
    <p-card class="m-4">
      <ng-template pTemplate="title">🏥 Gestión de Pacientes</ng-template>
      <ng-template pTemplate="content">

        <div class="filter-bar">
          <input pInputText placeholder="Buscar por nombre..." [(ngModel)]="filterName"
            (keyup.enter)="search()" style="flex:1; min-width: 160px" />
          <input pInputText placeholder="Número de documento exacto" [(ngModel)]="filterDoc"
            (keyup.enter)="search()" style="flex:1; min-width: 180px" />
          <p-button label="Buscar" icon="pi pi-search" (onClick)="search()" />
          <p-button label="Limpiar" icon="pi pi-times" severity="secondary" (onClick)="clear()" />
          <p-button label="Nuevo paciente" icon="pi pi-plus" severity="success" (onClick)="goToNew()" />
        </div>

        <p-table
          [value]="patients"
          [loading]="loading"
          [rows]="10"
          [paginator]="true"
          [rowsPerPageOptions]="[5, 10, 20]"
          responsiveLayout="scroll"
          styleClass="p-datatable-sm p-datatable-striped">
          <ng-template pTemplate="header">
            <tr>
              <th>Documento</th>
              <th>Nombre</th>
              <th>Apellidos</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Fecha creación</th>
              <th style="text-align:center">Acciones</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-p>
            <tr>
              <td><strong>{{ p.documentType }}</strong> {{ p.documentNumber }}</td>
              <td>{{ p.firstName }}</td>
              <td>{{ p.lastName }}</td>
              <td>{{ p.email || '—' }}</td>
              <td>{{ p.phoneNumber || '—' }}</td>
              <td>{{ p.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
              <td>
                <div class="action-buttons" style="justify-content:center">
                  <p-button icon="pi pi-eye" severity="info" [rounded]="true" [text]="true"
                    (onClick)="view(p)" pTooltip="Ver detalle" tooltipPosition="top" />
                  <p-button icon="pi pi-pencil" severity="warn" [rounded]="true" [text]="true"
                    (onClick)="edit(p)" pTooltip="Editar" tooltipPosition="top" />
                  <p-button icon="pi pi-trash" severity="danger" [rounded]="true" [text]="true"
                    (onClick)="confirmDelete(p)" pTooltip="Eliminar" tooltipPosition="top" />
                </div>
              </td>
            </tr>
          </ng-template>
          <ng-template pTemplate="empty">
            <tr>
              <td colspan="7" style="text-align:center; padding: 2rem; color: #6b7280;">
                <i class="pi pi-inbox" style="font-size:2rem; display:block; margin-bottom:0.5rem"></i>
                No se encontraron pacientes.
              </td>
            </tr>
          </ng-template>
        </p-table>

      </ng-template>
    </p-card>
  `
})
export class PatientListComponent implements OnInit {
  private patientService = inject(PatientService);
  private router = inject(Router);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  patients: Patient[] = [];
  totalCount = 0;
  loading = false;
  filterName = '';
  filterDoc = '';

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.patientService.getAll(1, 100, this.filterName || undefined, this.filterDoc || undefined)
      .subscribe({
        next: (res: PagedResult<Patient>) => {
          this.patients = res.items;
          this.totalCount = res.totalCount;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error cargando pacientes:', err);
          this.loading = false;
        }
      });
  }

  search() { this.load(); }
  clear() { this.filterName = ''; this.filterDoc = ''; this.load(); }
  goToNew() { this.router.navigate(['/patients/new']); }
  view(p: Patient) { this.router.navigate(['/patients', p.patientId]); }
  edit(p: Patient) { this.router.navigate(['/patients', p.patientId, 'edit']); }

  confirmDelete(p: Patient) {
    this.confirmationService.confirm({
      message: `¿Estás seguro de eliminar a ${p.firstName} ${p.lastName}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.patientService.delete(p.patientId).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Paciente eliminado.' });
            this.load();
          }
        });
      }
    });
  }
}
