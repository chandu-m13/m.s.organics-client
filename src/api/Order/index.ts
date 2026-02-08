import axiosInstance from '../axiosConfig';
import { type OrderResponse, type OrderSearchFilter } from '../../interfaces/Order.interface';

export const OrderService = {
  fetchOrders: async (
    limit: number,
    offset: number,
    filters?: OrderSearchFilter,
    sort?: Array<{ field: string; order: 'asc' | 'desc' }>
  ): Promise<any> => {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());

    if (filters?.orderUniqueId) {
      params.append('orderUniqueId', filters.orderUniqueId);
    }
    if (filters?.customerName) {
      params.append('customerName', filters.customerName);
    }
    if (filters?.customerEmail) {
      params.append('customerEmail', filters.customerEmail);
    }
    if (filters?.customerMobile) {
      params.append('customerMobile', filters.customerMobile);
    }
    if (filters?.deliveryDateFrom) {
      params.append('deliveryDateFrom', filters.deliveryDateFrom);
    }
    if (filters?.deliveryDateTo) {
      params.append('deliveryDateTo', filters.deliveryDateTo);
    }

    if (sort && sort.length > 0) {
      params.append('sort', JSON.stringify(sort));
    }

    const response = await axiosInstance.get(`/order?${params.toString()}`);
    return response.data;
  },

  confirmOrderByAdmin: async (orderUniqueId: string) => {
    const response = await axiosInstance.put(
      `/order/admin/confirm/${orderUniqueId}`
    );
    return response.data;
  },

  cancelOrderByAdmin: async (orderUniqueId: string) => {
    const response = await axiosInstance.put(
      `/order/admin/cancel/${orderUniqueId}`
    );
    return response.data;
  },

  getOrdersCount: async (searchFilter?: OrderSearchFilter) => {
    const params = new URLSearchParams();

    // Add search filter parameters
    if (searchFilter) {
      if (searchFilter.orderUniqueId) {
        params.append('orderUniqueId', searchFilter.orderUniqueId);
      }
      if (searchFilter.customerName) {
        params.append('customerName', searchFilter.customerName);
      }
      if (searchFilter.customerEmail) {
        params.append('customerEmail', searchFilter.customerEmail);
      }
      if (searchFilter.customerMobile) {
        params.append('customerMobile', searchFilter.customerMobile);
      }
      if (searchFilter.deliveryDateFrom) {
        params.append('deliveryDateFrom', searchFilter.deliveryDateFrom);
      }
      if (searchFilter.deliveryDateTo) {
        params.append('deliveryDateTo', searchFilter.deliveryDateTo);
      }
    }

    const response = await axiosInstance.get(`/order/count?${params.toString()}`);
    return response.data;
  },

  createOrderByAdmin: async (orderData: {
    customer: { name: string; mobile: string; email?: string };
    address: { addressLine1: string; city: string; district: string; pinCode: string };
    items: Array<{ productId: number; quantity: number }>;
    maxDateRequired: string;
  }) => {
    const response = await axiosInstance.post('/order/admin/create-order', orderData);
    return response.data;
  }
};
