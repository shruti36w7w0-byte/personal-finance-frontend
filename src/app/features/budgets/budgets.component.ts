import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BudgetService } from '../../core/services/budget.service';
import { CategoryService } from '../../core/services/category.service';
import { Budget } from '../../core/models/budget.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './budgets.component.html',
  styleUrl: './budgets.component.css',
})
export class BudgetsComponent implements OnInit {
  budgets: Budget[] = [];
  expenseCategories: Category[] = [];
  loading = false;
  errorMessage = '';

  showModal = false;
  editing: Budget | null = null;
  saving = false;
  formError = '';

  months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  private fb = inject(FormBuilder);

  form = this.fb.group({
    category_id: [null as number | null, [Validators.required]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    month: [new Date().getMonth() + 1, [Validators.required]],
    year: [new Date().getFullYear(), [Validators.required]],
  });

  constructor(
    private budgetService: BudgetService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (res) =>
        (this.expenseCategories = res.data.filter(
          (c) => c.type === 'expense' && c.status === 'active'
        )),
    });
    this.load();
  }

  load(): void {
    this.loading = true;
    this.budgetService.getAll().subscribe({
      next: (res) => {
        this.budgets = res.data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load budgets.';
        this.loading = false;
      },
    });
  }

  openCreate(): void {
    this.editing = null;
    this.formError = '';
    this.form.reset({
      category_id: null,
      amount: null,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    });
    this.showModal = true;
  }

  openEdit(budget: Budget): void {
    this.editing = budget;
    this.formError = '';
    this.form.reset({
      category_id: budget.category.id,
      amount: budget.budget_amount,
      month: budget.month,
      year: budget.year,
    });
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.formError = '';
    const payload = this.form.getRawValue() as any;

    const request$ = this.editing
      ? this.budgetService.update(this.editing.id, payload)
      : this.budgetService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.showModal = false;
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.formError = err?.error?.message || 'Unable to save budget.';
      },
    });
  }

  statusClass(status: string): string {
    if (status === 'Exceeded') return 'badge-exceeded';
    if (status === 'Warning') return 'badge-warning';
    return 'badge-safe';
  }
}
