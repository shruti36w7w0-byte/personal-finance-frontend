export interface Budget {
  id: number;
  category: { id: number | null; name: string | null; type: string | null };
  month: number;
  year: number;
  budget_amount: number;
  actual_amount: number;
  remaining_amount: number;
  usage_percentage: number;
  status: 'Safe' | 'Warning' | 'Exceeded';
  created_at?: string;
  updated_at?: string;
}

export interface BudgetRequest {
  category_id: number;
  amount: number;
  month: number;
  year: number;
}
