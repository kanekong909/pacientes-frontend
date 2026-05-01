import { TestBed } from '@angular/core/testing';
import { PatientListComponent } from './patient-list';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { PatientService } from '../../../../core/services/patient.service';
import { of } from 'rxjs';

describe('PatientListComponent', () => {
  let mockPatientService: jasmine.SpyObj<PatientService>;

  beforeEach(async () => {
    mockPatientService = jasmine.createSpyObj('PatientService', ['getAll', 'delete']);
    mockPatientService.getAll.and.returnValue(of({
      items: [
        {
          patientId: 1,
          documentType: 'CC',
          documentNumber: '123456',
          firstName: 'Juan',
          lastName: 'Pérez',
          birthDate: '1990-01-01',
          createdAt: '2026-01-01T00:00:00'
        }
      ],
      totalCount: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1
    }));

    await TestBed.configureTestingModule({
      imports: [PatientListComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAnimationsAsync(),
        providePrimeNG({ theme: { preset: Aura } }),
        { provide: PatientService, useValue: mockPatientService }
      ]
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(PatientListComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should load patients on init', () => {
    const fixture = TestBed.createComponent(PatientListComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(mockPatientService.getAll).toHaveBeenCalled();
    expect(component.patients.length).toBe(1);
    expect(component.patients[0].firstName).toBe('Juan');
  });

  it('should clear filters and reload', () => {
    const fixture = TestBed.createComponent(PatientListComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.filterName = 'test';
    component.filterDoc = '123';
    component.clear();
    expect(component.filterName).toBe('');
    expect(component.filterDoc).toBe('');
    expect(mockPatientService.getAll).toHaveBeenCalledTimes(2);
  });
});
