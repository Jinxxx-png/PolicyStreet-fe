import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Employee {
  id: number;
  name: string;
  position: string;
  salary: number;
  department: string;
  hireDate: string;
}

export type EmployeeInput = Omit<Employee, 'id'>;

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:5119/api/employees';

  getAll() {
    return this.http.get<Employee[]>(this.apiUrl);
  }

    create(employee: EmployeeInput) {
    return this.http.post<Employee>(this.apiUrl, employee);
    }

    update(employeeId: number, employee: EmployeeInput) {
    return this.http.put<Employee>(`${this.apiUrl}/${employeeId}`, employee, {responseType: 'text'});
    }

    delete(employeeId: number) {
    return this.http.delete(`${this.apiUrl}/${employeeId}`, {responseType: 'text'});
    }
}