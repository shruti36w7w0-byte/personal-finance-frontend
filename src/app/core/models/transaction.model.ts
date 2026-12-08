export type PaymentMode =
  | 'cash'
  | 'bank'
  | 'credit_card'
  | 'debit_card'
  | 'upi'
  | 'wallet'
  | 'other';

export interface TransactionCategoryRef {
  id: number | null;
  name: string | null;
  type: string | null;
}

export interface Transaction {
  id: number;
  category: TransactionCategoryRef;
  type: 'income' | 'expense';
  amount: number;
  transaction_date: string;
  description: string | null;
  payment_mode: PaymentMode;
  notes: string | null;
  tags: string[] | null;
  created_at?: string;
  updated_at?: string;
}

export interface TransactionRequest {
  category_id: number;
  type: 'income' | 'expense';
  amount: number;
  transaction_date: string;
  description?: string | null;
  payment_mode: PaymentMode;
  notes?: string | null;
  tags?: string[] | null;
}

export interface TransactionFilters {
  type?: 'income' | 'expense' | '';
  category_id?: number | '';
  payment_mode?: PaymentMode | '';
  min_amount?: number | null;
  max_amount?: number | null;
  from_date?: string | '';
  to_date?: string | '';
  keyword?: string | '';
  per_page?: number;
  page?: number;
}
