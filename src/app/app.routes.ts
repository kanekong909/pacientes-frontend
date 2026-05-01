import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  {
    path: 'patients',
    loadComponent: () =>
      import('./features/patients/components/patient-list/patient-list')
        .then(m => m.PatientListComponent)
  },
  {
    path: 'patients/new',
    loadComponent: () =>
      import('./features/patients/components/patient-form/patient-form')
        .then(m => m.PatientFormComponent)
  },
  {
    path: 'patients/:id/edit',
    loadComponent: () =>
      import('./features/patients/components/patient-form/patient-form')
        .then(m => m.PatientFormComponent)
  },
  {
    path: 'patients/:id',
    loadComponent: () =>
      import('./features/patients/components/patient-detail/patient-detail')
        .then(m => m.PatientDetailComponent)
  }
];
