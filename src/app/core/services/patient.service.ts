import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Patient {
  patientId: number;
  documentType: string;
  documentNumber: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  phoneNumber?: string;
  email?: string;
  createdAt: string;
}

export interface CreatePatient {
  documentType: string;
  documentNumber: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  phoneNumber?: string;
  email?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5138/api/patients';

  getAll(page = 1, pageSize = 10, name?: string, documentNumber?: string): Observable<PagedResult<Patient>> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);
    if (name) params = params.set('name', name);
    if (documentNumber) params = params.set('documentNumber', documentNumber);
    return this.http.get<PagedResult<Patient>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${id}`);
  }

  create(patient: CreatePatient): Observable<Patient> {
    return this.http.post<Patient>(this.apiUrl, patient);
  }

  update(id: number, patient: Partial<CreatePatient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrl}/${id}`, patient);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getCreatedAfter(fromDate: string): Observable<Patient[]> {
    const params = new HttpParams().set('fromDate', fromDate);
    return this.http.get<Patient[]>(`${this.apiUrl}/created-after`, { params });
  }
}
