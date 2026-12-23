import { Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { Employee, EmployeeService, EmployeeInput } from './services/employee.service';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

@Component({
  imports: [RouterOutlet, ReactiveFormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  ngOnInit(): void {
    this.employeeService.getAll().subscribe({
      next: (employees) => this.employees.set(employees),
      error: (error) => this.errorMessage.set(error.message)
    });
  }
  protected readonly title = signal('PolicyStreet Employees System');
  private readonly employeeService = inject(EmployeeService);
  private readonly fb = inject(FormBuilder);
  protected readonly employees = signal<Employee[]>([]);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly editingId = signal<number | null>(null);
  protected readonly toastMessage = signal<string | null>(null);

  protected readonly employeeForm = this.fb.group({
    name: ['', Validators.required],
    position: ['', Validators.required],
    salary: [null as number | null, [Validators.required, Validators.min(1700)]],
    department: ['', Validators.required],
    hireDate: ['', Validators.required]
  });

  protected readonly showAddEmployeeForm = signal(false);

  addEmployee() {
    this.title.set('Add Employee');
    this.showAddEmployeeForm.set(true);
    this.editingId.set(null);
    this.employeeForm.reset();
  }

  listEmployees() {
    this.title.set('List Employees');
    this.editingId.set(null);
    this.employeeForm.reset();
  }

  editEmployee(employeeId: number) {
    const employee = this.employees().find(emp => emp.id === employeeId);
    if (!employee) return;
    this.title.set('Edit Employee');
    this.editingId.set(employeeId);
    this.employeeForm.reset({
      name: employee.name,
      position: employee.position,
      salary: employee.salary,
      department: employee.department,
      hireDate: employee.hireDate.slice(0, 10)
    });
    this.showAddEmployeeForm.set(true);
    this.ngOnInit();
  }

  deleteEmployee(employeeId: number) {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    this.DeleteEmployee(employeeId);
  }

  submitForm() {
    if (this.employeeForm.invalid) return;
    if (!this.employeeForm.dirty) {
      this.errorMessage.set('No changes made to the form.');
      return;
    }
    if (this.employeeForm.invalid) {
      this.errorMessage.set('Please correct the errors in the form before submitting.');
      return;
    }

    const data = this.employeeForm.getRawValue() as EmployeeInput;
    const id = this.editingId();
    const request: Observable<unknown> =
      id === null ? this.employeeService.create(data) : this.employeeService.update(id, data);

    request.subscribe({
      next: () => {
        this.errorMessage.set(null);
        this.loadEmployees();
        this.showToast(id === null ? 'Employee added successfully!' : 'Employee updated successfully!');
        this.closeForm();
      },
      error: (error) => this.errorMessage.set(error.message),
    });
  }

  private loadEmployees() {
    this.employeeService.getAll().subscribe({
      next: (employees) => this.employees.set(employees),
      error: (error) => this.errorMessage.set(error.message)
    });
  }

  private showToast(message: string) {
    clearTimeout((this as any).toastTimeout);
    this.toastMessage.set(message);
    (this as any).toastTimeout = setTimeout(() => {
      this.toastMessage.set(null);
    }, 3000);
  }

  private DeleteEmployee(employeeId: number) {
    this.employeeService.delete(employeeId).subscribe({
      next: () => {
        this.errorMessage.set(null);
        this.loadEmployees();
        this.showToast('Employee deleted successfully!');
      },
      error: (error) => this.errorMessage.set(error.message),
    });
  }

  closeForm() {
    this.showAddEmployeeForm.set(false);
    this.employeeForm.reset();
    this.editingId.set(null);
    this.title.set('PolicyStreet Employees System');
    this.errorMessage.set(null);
  }
  
  protected toggleAddEmployeeForm() {
    if (this.showAddEmployeeForm()) {
      this.closeForm();
    } else {
      this.addEmployee();
    }
  }

  protected showFormErrors(controlName: string): boolean {
    const control = this.employeeForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
