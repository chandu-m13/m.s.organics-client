export interface StockBatch {
  id: number;
  quantity_produced: number;
  quantity_allocated: number;
  price_per_kg: number;
  batch_code: string;
  start_date: string | Date;
  end_date: string | Date;
  is_active: boolean;
  fk_id_product: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  product?: {
    id: number;
    name: string;
    description: string;
    price_per_kg: number;
  };
}

export interface StockBatchFilters {
  batchCode?: string;
  productIds?: number[];
  fromStartDate?: string | Date;
  toStartDate?: string | Date;
  fromEndDate?: string | Date;
  toEndDate?: string | Date;
  onlyActive?: boolean;
  limit?: number;
  offset?: number;
}

export interface StockBatchCreatePayload {
  fk_id_product: number;
  quantity_produced: number;
  start_date: string | Date;
  end_date: string | Date;
  price_per_kg: number;
}

export interface StockBatchUpdatePayload {
  fk_id_product?: number;
  quantity_produced?: number;
  quantity_allocated?: number;
  end_date?: string | Date;
  is_active?: boolean;
}

