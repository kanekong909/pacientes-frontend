import { Component, inject, OnInit, OnDestroy } from '@angular/core';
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
import { TagModule } from 'primeng/tag';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { PatientService, Patient, PagedResult } from '../../../../core/services/patient.service';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule,
    InputTextModule, ConfirmDialogModule, ToastModule, CardModule, TagModule
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.scss'
})
export class PatientListComponent implements OnInit, OnDestroy {
  private patientService = inject(PatientService);
  private router = inject(Router);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  patients: Patient[] = [];
  totalCount = 0;
  loading = false;
  searching = false;
  exporting = false;
  skeletonRows = Array(6).fill(0);
  skeletonHeaders = [
    { width: '70%' }, { width: '60%' }, { width: '65%' },
    { width: '80%' }, { width: '55%' }, { width: '75%' }, { width: '50%' }
  ];
  filterName = '';
  filterDoc = '';

  private nameSearch$ = new Subject<string>();
  private docSearch$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.load();

    this.nameSearch$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.searching = false;
      this.load();
    });

    this.docSearch$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.searching = false;
      this.load();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onNameChange(value: string) {
    this.searching = true;
    this.nameSearch$.next(value);
  }

  onDocChange(value: string) {
    this.searching = true;
    this.docSearch$.next(value);
  }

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

  exportExcel() {
    this.exporting = true;
    this.patientService.getAll(1, 10000, this.filterName || undefined, this.filterDoc || undefined)
      .subscribe({
        next: (res) => {
          const data = res.items.map(p => ({
            'Tipo Documento': p.documentType,
            'Número Documento': p.documentNumber,
            'Nombres': p.firstName,
            'Apellidos': p.lastName,
            'Fecha Nacimiento': new Date(p.birthDate).toLocaleDateString('es-CO'),
            'Teléfono': p.phoneNumber || '',
            'Email': p.email || '',
            'Fecha Creación': new Date(p.createdAt).toLocaleDateString('es-CO')
          }));

          const ws = XLSX.utils.json_to_sheet(data);
          const wb = XLSX.utils.book_new();

          ws['!cols'] = [
            { wch: 16 }, { wch: 20 }, { wch: 20 },
            { wch: 20 }, { wch: 18 }, { wch: 16 },
            { wch: 28 }, { wch: 18 }
          ];

          XLSX.utils.book_append_sheet(wb, ws, 'Pacientes');
          const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
          const blob = new Blob([buffer], { type: 'application/octet-stream' });
          saveAs(blob, `pacientes_${new Date().toISOString().split('T')[0]}.xlsx`);

          this.exporting = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `${res.items.length} pacientes exportados correctamente.`
          });
        },
        error: () => { this.exporting = false; }
      });
  }

  clear() {
    this.filterName = '';
    this.filterDoc = '';
    this.load();
  }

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
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: 'Paciente eliminado correctamente.'
            });
            this.load();
          }
        });
      }
    });
  }
}
