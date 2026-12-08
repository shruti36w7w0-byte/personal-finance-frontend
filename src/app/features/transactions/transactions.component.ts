import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TransactionService } from '../../core/services/transaction.service';
import { CategoryService } from '../../core/services/category.service';
import { Transaction, TransactionFilters, PaymentMode } from '../../core/models/transaction.model';
import { Category } from '../../core/models/category.model';
import { Pagination } from '../../core/models/api-response.model';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css',
})
export class TransactionsComponent implements OnInit {
  transactions: Transaction[] = [];
  categories: Category[] = [];
  pagination: Pagination | null = null;
  loading = false;
  errorMessage = '';

  paymentModes: PaymentMode[] = ['cash', 'bank', 'credit_card', 'debit_card', 'upi', 'wallet', 'other'];

  filters: TransactionFilters = {
    type: '',
    category_id: '',
    payment_mode: '',
    from_date: '',
    to_date: '',
    keyword: '',
    per_page: 10,
    page: 1,
  };

  showModal = false;
  editing: Transaction | null = null;
  saving = false;
  formError = '';

  private fb = inject(FormBuilder);

  form = this.fb.group({
    category_id: [null as number | null, [Validators.required]],
    type: ['expense', [Validators.required]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    transaction_date: ['', [Validators.required]],
    description: [''],
    payment_mode: ['cash', [Validators.required]],
    notes: [''],
    tagsInput: [''],
  });

  constructor(
    private transactionService: TransactionService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (res) => (this.categories = res.data),
    });
    this.load();
  }

  load(): void {
    this.loading = true;
    this.transactionService.getAll(this.filters).subscribe({
      next: (res) => {
        this.transactions = res.data;
        this.pagination = res.pagination;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load transactions.';
        this.loading = false;
      },
    });
  }

  applyFilters(): void {
    this.filters.page = 1;
    this.load();
  }

  resetFilters(): void {
    this.filters = { type: '', category_id: '', payment_mode: '', from_date: '', to_date: '', keyword: '', per_page: 10, page: 1 };
    this.load();
  }

  goToPage(page: number): void {
    if (page < 1 || (this.pagination && page > this.pagination.last_page)) return;
    this.filters.page = page;
    this.load();
  }

  openCreate(): void {
    this.editing = null;
    this.formError = '';
    this.form.reset({
      category_id: null,
      type: 'expense',
      amount: null,
      transaction_date: new Date().toISOString().slice(0, 10),
      description: '',
      payment_mode: 'cash',
      notes: '',
      tagsInput: '',
    });
    this.showModal = true;
  }

  openEdit(txn: Transaction): void {
    this.editing = txn;
    this.formError = '';
    this.form.reset({
      category_id: txn.category.id,
      type: txn.type,
      amount: txn.amount,
      transaction_date: txn.transaction_date,
      description: txn.description || '',
      payment_mode: txn.payment_mode,
      notes: txn.notes || '',
      tagsInput: (txn.tags || []).join(', '),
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

    const raw = this.form.getRawValue();
    const tags = raw.tagsInput
      ? raw.tagsInput.split(',').map((t) => t.trim()).filter((t) => !!t)
      : [];

    const payload = {
      category_id: raw.category_id as number,
      type: raw.type as 'income' | 'expense',
      amount: raw.amount as number,
      transaction_date: raw.transaction_date as string,
      description: raw.description || null,
      payment_mode: raw.payment_mode as PaymentMode,
      notes: raw.notes || null,
      tags,
    };

    const request$ = this.editing
      ? this.transactionService.update(this.editing.id, payload)
      : this.transactionService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.showModal = false;
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.formError = err?.error?.message || 'Unable to save transaction.';
      },
    });
  }

  remove(txn: Transaction): void {
    if (!confirm('Delete this transaction?')) return;
    this.transactionService.delete(txn.id).subscribe({
      next: () => this.load(),
      error: () => (this.errorMessage = 'Unable to delete transaction.'),
    });
  }

  get filteredCategoriesForForm(): Category[] {
    const type = this.form.get('type')?.value;
    return this.categories.filter((c) => c.type === type && c.status === 'active');
  }
}
