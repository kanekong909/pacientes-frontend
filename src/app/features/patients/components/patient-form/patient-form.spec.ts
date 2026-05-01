import { TestBed } from '@angular/core/testing';
import { PatientFormComponent } from './patient-form';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { PatientService } from '../../../../core/services/patient.service';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

describe('PatientFormComponent', () => {
  let mockPatientService: jasmine.SpyObj<PatientService>;

  beforeEach(async () => {
    mockPatientService = jasmine.createSpyObj('PatientService', ['getById', 'create', 'update']);
    mockPatientService.create.and.returnValue(of({} as any));

    await TestBed.configureTestingModule({
      imports: [PatientFormComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAnimationsAsync(),
        providePrimeNG({ theme: { preset: Aura } }),
        { provide: PatientService, useValue: mockPatientService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } }
      ]
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(PatientFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    const fixture = TestBed.createComponent(PatientFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.form.get('firstName')?.value).toBe('');
    expect(component.form.get('documentNumber')?.value).toBe('');
  });

  it('should mark form as invalid when required fields are empty', () => {
    const fixture = TestBed.createComponent(PatientFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.form.invalid).toBeTrue();
  });
});
