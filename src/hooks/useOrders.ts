import { useState, useEffect } from 'react';
import type { Order, OrderSearchFilter, OrderPagination } from '../interfaces/Order.interface';
import { OrderService } from '../api/Order';
import { toast } from 'react-hot-toast';

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<OrderPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [searchFilter, setSearchFilter] = useState<OrderSearchFilter>({});

  const fetchOrders = async (page: number = 0, size: number = pageSize, filters: OrderSearchFilter = {}) => {
    setLoading(true);
    try {
      const offset = page * size;
      const response = await OrderService.fetchOrders(size, offset, filters);

      if (response.success) {
        setOrders(response.data.orders);
        setPagination(response.data.pagination);
      } else {
        console.error('Failed to fetch orders:', response);
        toast.error('Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  const search = (filters: OrderSearchFilter) => {
    setSearchFilter(filters);
    setCurrentPage(0);
    fetchOrders(0, pageSize, filters);
  };

  const changePage = (newPage: number) => {
    setCurrentPage(newPage);
    fetchOrders(newPage, pageSize, searchFilter);
  };

  const changePageSize = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(0);
    fetchOrders(0, newSize, searchFilter);
  };

  const clearFilters = () => {
    setSearchFilter({});
    setCurrentPage(0);
    fetchOrders(0, pageSize, {});
  };

  // Initial fetch
  useEffect(() => {
    fetchOrders(currentPage, pageSize, searchFilter);
  }, []);

  return {
    orders,
    pagination,
    loading,
    currentPage,
    pageSize,
    searchFilter,
    fetchOrders,
    search,
    changePage,
    changePageSize,
    clearFilters,
  };
};
