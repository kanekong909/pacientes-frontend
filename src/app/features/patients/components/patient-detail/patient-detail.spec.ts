import { TestBed } from '@angular/core/testing';
import { PatientDetailComponent } from './patient-detail';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { PatientService } from '../../../../core/services/patient.service';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

describe('PatientDetailComponent', () => {
  let mockPatientService: jasmine.SpyObj<PatientService>;

  beforeEach(async () => {
    mockPatientService = jasmine.createSpyObj('PatientService', ['getById']);
    mockPatientService.getById.and.returnValue(of({
      patientId: 1,
      documentType: 'CC',
      documentNumber: '123456',
      firstName: 'Juan',
      lastName: 'Pérez',
      birthDate: '1990-01-01',
      createdAt: '2026-01-01T00:00:00'
    }));

    await TestBed.configureTestingModule({
      imports: [PatientDetailComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAnimationsAsync(),
        providePrimeNG({ theme: { preset: Aura } }),
        { provide: PatientService, useValue: mockPatientService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } }
      ]
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(PatientDetailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load patient on init', () => {
    const fixture = TestBed.createComponent(PatientDetailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(mockPatientService.getById).toHaveBeenCalledWith(1);
    expect(component.patient?.firstName).toBe('Juan');
  });
});
