import axiosInstance from '../axiosConfig';

export interface ProductFilters {
  limit?: number;
  offset?: number;
  onlyActive?: boolean;
  q?: string;
  sort?: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price_per_kg: number;
  is_active: boolean;
  image?: { id: number; name: string; source_url: string };
}

export const fetchProducts = async (filters?: ProductFilters): Promise<any> => {
  const params = new URLSearchParams();

  if (filters?.limit !== undefined) params.append('limit', filters.limit.toString());
  if (filters?.offset !== undefined) params.append('offset', filters.offset.toString());
  if (filters?.onlyActive !== undefined) params.append('onlyActive', String(filters.onlyActive));
  if (filters?.q) params.append('q', filters.q);
  if (filters?.sort) params.append('sort', filters.sort);

  const response = await axiosInstance.get(`/product/fetch-products?${params.toString()}`);
  return response.data;
};