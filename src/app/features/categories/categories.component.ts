import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  loading = false;
  errorMessage = '';

  showModal = false;
  editing: Category | null = null;
  saving = false;
  formError = '';

  private fb = inject(FormBuilder);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    type: ['expense', [Validators.required]],
    status: ['active'],
  });

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.categoryService.getAll().subscribe({
      next: (res) => {
        this.categories = res.data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load categories.';
        this.loading = false;
      },
    });
  }

  openCreate(): void {
    this.editing = null;
    this.formError = '';
    this.form.reset({ name: '', type: 'expense', status: 'active' });
    this.showModal = true;
  }

  openEdit(category: Category): void {
    this.editing = category;
    this.formError = '';
    this.form.reset({
      name: category.name,
      type: category.type,
      status: category.status,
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
      ? this.categoryService.update(this.editing.id, payload)
      : this.categoryService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.showModal = false;
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.formError = err?.error?.message || 'Unable to save category.';
      },
    });
  }

  remove(category: Category): void {
    if (!confirm(`Delete category "${category.name}"?`)) return;

    this.categoryService.delete(category.id).subscribe({
      next: () => this.load(),
      error: () => (this.errorMessage = 'Unable to delete category.'),
    });
  }
}
