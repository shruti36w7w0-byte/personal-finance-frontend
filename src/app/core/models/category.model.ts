export type CategoryType = 'income' | 'expense';
export type CategoryStatus = 'active' | 'inactive';

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  status: CategoryStatus;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryRequest {
  name: string;
  type: CategoryType;
  status?: CategoryStatus;
}
