import axiosInstance from '../axiosConfig';
import type { StockBatchFilters, StockBatchCreatePayload, StockBatchUpdatePayload } from "../../interfaces/StockBatch.interface";

const buildFilterParams = (filters?: Omit<StockBatchFilters, 'limit' | 'offset'>) => {
  const params = new URLSearchParams();

  if (filters?.batchCode) params.append('batchCode', filters.batchCode);
  if (filters?.productIds && filters.productIds.length > 0) {
    params.append('productIds', filters.productIds.join(','));
  }
  if (filters?.fromStartDate) params.append('fromStartDate', String(filters.fromStartDate));
  if (filters?.toStartDate) params.append('toStartDate', String(filters.toStartDate));
  if (filters?.fromEndDate) params.append('fromEndDate', String(filters.fromEndDate));
  if (filters?.toEndDate) params.append('toEndDate', String(filters.toEndDate));
  if (filters?.onlyActive !== undefined) params.append('onlyActive', String(filters.onlyActive));

  return params;
};

export const fetchStockBatches = async (filters?: StockBatchFilters & { sort?: Array<{ field: string; order: 'asc' | 'desc' }> }): Promise<any> => {
  const params = buildFilterParams(filters);

  if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
  if (filters?.offset !== undefined) params.append('offset', filters.offset.toString());
  if (filters?.sort && filters.sort.length > 0) {
    params.append('sort', JSON.stringify(filters.sort));
  }

  const response = await axiosInstance.get(`/stock-batch?${params.toString()}`);
  return response.data;
};

export const countStockBatches = async (filters?: Omit<StockBatchFilters, 'limit' | 'offset'>): Promise<any> => {
  const params = buildFilterParams(filters);
  const response = await axiosInstance.get(`/stock-batch/count?${params.toString()}`);
  return response.data;
};

export const createStockBatch = async (payload: StockBatchCreatePayload): Promise<any> => {
  const response = await axiosInstance.post(`/stock-batch`, payload);
  return response.data;
};

export const updateStockBatch = async (id: number, payload: StockBatchUpdatePayload): Promise<any> => {
  const response = await axiosInstance.put(`/stock-batch/${id}`, payload);
  return response.data;
};

export const deleteStockBatch = async (id: number): Promise<any> => {
  const response = await axiosInstance.delete(`/stock-batch/${id}`);
  return response.data;
};

