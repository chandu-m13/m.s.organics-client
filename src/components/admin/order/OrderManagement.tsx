import React, { useState, useEffect, useMemo } from 'react';
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  getFilteredRowModel,
  type ColumnFiltersState,
  type VisibilityState,
} from '@tanstack/react-table';
import type { Order, OrderSearchFilter, OrderPagination } from '../../../interfaces/Order.interface';
import { OrderService } from '../../../api/Order';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Card, CardContent } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Search, Filter, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X, Eye, CheckCircle, XCircle, Columns3, ArrowUpDown, ArrowUp, ArrowDown, Loader2, Plus } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { DatePicker } from '../../ui/date-picker';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../../ui/dropdown-menu';
import { fetchProducts, type Product } from '../../../api/Product';
import { Label } from '../../ui/label';

const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<OrderPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [searchFilter, setSearchFilter] = useState<OrderSearchFilter>({});
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ type: 'approve' | 'cancel', order: Order } | null>(null);
  const [confirming, setConfirming] = useState(false);

  // Create Order Dialog state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [newOrderForm, setNewOrderForm] = useState({
    customer: { name: '', mobile: '', email: '' },
    address: { addressLine1: '', city: '', district: '', pinCode: '' },
    items: [{ productId: 0, quantity: 1 }],
    maxDateRequired: ''
  });

  // Fetch orders function
  const fetchOrders = async (page: number = 0, size: number = pageSize, filters: OrderSearchFilter = {}, sortState: SortingState = sorting) => {
    setLoading(true);
    try {
      const offset = page * size;

      // Build sort param from TanStack Table sorting state
      const sortParam = sortState.length > 0
        ? sortState.map(s => ({
          field: s.id === 'customer.name' ? 'customer_name' : s.id,
          order: s.desc ? 'desc' as const : 'asc' as const
        }))
        : undefined;

      const response = await OrderService.fetchOrders(size, offset, filters, sortParam);

      if (response.success) {
        setOrders(response.data.orders);
        setPagination(response.data.pagination);
      } else {
        toast.error('Failed to fetch orders', { position: 'top-right', duration: 3000 });
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Error fetching orders', { position: 'top-right', duration: 3000 });
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchOrders(currentPage, pageSize, searchFilter, sorting);
  }, []);

  // Refetch when sorting changes
  useEffect(() => {
    if (sorting.length > 0) {
      fetchOrders(currentPage, pageSize, searchFilter, sorting);
    }
  }, [sorting]);

  // Auto-search when filters change (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(0);
      fetchOrders(0, pageSize, searchFilter, sorting);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchFilter]);

  // Handle clear filters
  const handleClearFilters = () => {
    setSearchFilter({});
    setCurrentPage(0);
    fetchOrders(0, pageSize, {});
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    fetchOrders(newPage, pageSize, searchFilter);
  };

  // Handle page size change
  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(0);
    fetchOrders(0, newSize, searchFilter);
  };

  // Handle confirm approve action
  const handleConfirmApprove = async () => {
    if (!confirmAction || confirmAction.type !== 'approve') return;

    try {
      const response = await OrderService.confirmOrderByAdmin(confirmAction.order.order_unique_id);
      if (response.success) {
        toast.success('Order approved successfully!', { position: 'top-right', duration: 3000 });
        fetchOrders(currentPage, pageSize, searchFilter);
      } else {
        toast.error('Failed to approve order', { position: 'top-right', duration: 3000 });
      }
    } catch (error) {
      console.error('Error approving order:', error);
      toast.error('Error approving order', { position: 'top-right', duration: 3000 });
    } finally {
      setConfirmAction(null);
    }
  };

  // Handle confirm cancel action
  const handleConfirmCancel = async () => {
    if (!confirmAction || confirmAction.type !== 'cancel') return;

    try {
      const response = await OrderService.cancelOrderByAdmin(confirmAction.order.order_unique_id);
      if (response.success) {
        toast.success('Order cancelled successfully!', { position: 'top-right', duration: 3000 });
        fetchOrders(currentPage, pageSize, searchFilter);
      } else {
        toast.error('Failed to cancel order', { position: 'top-right', duration: 3000 });
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Error cancelling order', { position: 'top-right', duration: 3000 });
    } finally {
      setConfirmAction(null);
    }
  };

  // Fetch products for order creation
  useEffect(() => {
    if (isCreateDialogOpen) {
      const loadProducts = async () => {
        try {
          const response = await fetchProducts({ onlyActive: true });
          if (response.success) {
            setProducts(response.data.products || []);
          }
        } catch (error) {
          console.error('Error fetching products:', error);
          toast.error('Failed to load products', { position: 'top-right', duration: 3000 });
        }
      };
      loadProducts();
    }
  }, [isCreateDialogOpen]);

  // Handle create order
  const handleCreateOrder = async () => {
    try {
      // Validation
      if (!newOrderForm.customer.name || !newOrderForm.customer.mobile) {
        toast.error('Please provide customer name and mobile number', { position: 'top-right', duration: 3000 });
        return;
      }

      if (!newOrderForm.address.addressLine1 || !newOrderForm.address.city || !newOrderForm.address.district || !newOrderForm.address.pinCode) {
        toast.error('Please fill all address fields', { position: 'top-right', duration: 3000 });
        return;
      }

      if (newOrderForm.items.length === 0 || newOrderForm.items.some(item => item.productId === 0 || item.quantity <= 0)) {
        toast.error('Please add at least one valid product', { position: 'top-right', duration: 3000 });
        return;
      }

      if (!newOrderForm.maxDateRequired) {
        toast.error('Please select delivery date', { position: 'top-right', duration: 3000 });
        return;
      }

      setCreating(true);
      const response = await OrderService.createOrderByAdmin(newOrderForm);

      if (response.success) {
        toast.success('Order created successfully!', { position: 'top-right', duration: 3000 });
        setIsCreateDialogOpen(false);
        resetNewOrderForm();
        fetchOrders(currentPage, pageSize, searchFilter);
      } else {
        toast.error(response.message || 'Failed to create order', { position: 'top-right', duration: 3000 });
      }
    } catch (error: any) {
      console.error('Error creating order:', error);
      toast.error(error?.response?.data?.message || 'Error creating order', { position: 'top-right', duration: 3000 });
    } finally {
      setCreating(false);
    }
  };

  // Reset form
  const resetNewOrderForm = () => {
    setNewOrderForm({
      customer: { name: '', mobile: '', email: '' },
      address: { addressLine1: '', city: '', district: '', pinCode: '' },
      items: [{ productId: 0, quantity: 1 }],
      maxDateRequired: ''
    });
  };

  // Add product item
  const addProductItem = () => {
    setNewOrderForm({
      ...newOrderForm,
      items: [...newOrderForm.items, { productId: 0, quantity: 1 }]
    });
  };

  // Remove product item
  const removeProductItem = (index: number) => {
    const newItems = newOrderForm.items.filter((_, i) => i !== index);
    setNewOrderForm({ ...newOrderForm, items: newItems.length > 0 ? newItems : [{ productId: 0, quantity: 1 }] });
  };

  // Update product item
  const updateProductItem = (index: number, field: 'productId' | 'quantity', value: number) => {
    const newItems = [...newOrderForm.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setNewOrderForm({ ...newOrderForm, items: newItems });
  };

  // Table columns definition
  const columns: ColumnDef<Order>[] = useMemo(
    () => [
      {
        accessorKey: 'order_unique_id',
        header: 'Order ID',
        enableSorting: true,
        cell: ({ row }) => (
          <div className="font-medium text-xs">{row.getValue('order_unique_id')}</div>
        ),
      },
      {
        accessorKey: 'customer.name',
        id: 'customer.name',
        header: 'Customer',
        enableSorting: true,
        cell: ({ row }) => (
          <div className="font-medium text-xs">{row.original.customer.name}</div>
        ),
      },
      {
        accessorKey: 'customer.email',
        header: 'Email',
        cell: ({ row }) => (
          <div className="text-xs text-gray-600">{row.original.customer.email}</div>
        ),
      },
      {
        accessorKey: 'customer.mobile_number',
        header: 'Mobile',
        cell: ({ row }) => (
          <div className="text-xs text-gray-600">{row.original.customer.mobile_number}</div>
        ),
      },
      {
        accessorKey: 'delivery_date',
        header: 'Delivery Date',
        enableSorting: true,
        cell: ({ row }) => {
          const deliveryDate = row.getValue('delivery_date') as string;
          return (
            <div className="text-xs">
              {deliveryDate ? new Date(deliveryDate).toLocaleDateString() : 'Not set'}
            </div>
          );
        },
      },
      {
        accessorKey: 'orderDateConfirmation.label',
        header: 'Status',
        cell: ({ row }) => {
          const status = row.original.orderDateConfirmation.label;
          const getStatusColor = (status: string) => {
            switch (status.toLowerCase().replace(/\s+/g, '')) {
              case 'approvedbyadmin':
                return 'bg-green-100 text-green-800';
              case 'confirmedbycustomer':
                return 'bg-yellow-100 text-yellow-800';
              case 'cancelled':
                return 'bg-red-100 text-red-800';
              default:
                return 'bg-gray-100 text-gray-800';
            }
          };
          return (
            <Badge className={`${getStatusColor(status)} text-[10px]`}>
              {status}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ row }) => (
          <div className="text-xs">
            {new Date(row.getValue('createdAt')).toLocaleDateString()}
          </div>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const order = row.original;
          const status = order.orderDateConfirmation.label.toLowerCase();

          const handleApprove = () => {
            setConfirmAction({ type: 'approve', order });
          };

          const handleCancel = () => {
            setConfirmAction({ type: 'cancel', order });
          };

          const handleViewDetails = () => {
            setSelectedOrder(order);
            setIsDialogOpen(true);
          };

          const isConfirmedByCustomer = status.includes('confirmed') && !status.includes('admin');
          const isApprovedByAdmin = status.includes('approved') || status.includes('admin');

          return (
            <div className="flex gap-2">
              {/* Eye button - always visible */}
              <Button
                size="sm"
                variant="outline"
                onClick={handleViewDetails}
                className="text-xs h-6 px-2"
                title="View Details"
              >
                <Eye className="h-3 w-3" />
              </Button>

              {/* Approve button - shown when confirmed by customer */}
              {isConfirmedByCustomer && (
                <Button
                  size="sm"
                  onClick={handleApprove}
                  className="bg-green-500 hover:bg-green-700 text-xs h-6 px-2"
                  title="Approve Order"
                >
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Approve
                </Button>
              )}

              {/* Cancel button - shown when approved by admin */}
              {isApprovedByAdmin && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleCancel}
                  className="text-xs h-6 px-2"
                  title="Cancel Order"
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  Cancel
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [currentPage, pageSize, searchFilter, fetchOrders]
  );

  const table = useReactTable({
    data: orders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
    manualPagination: true,
    pageCount: pagination?.totalPages || 0,
  });

  return (
    <div className="space-y-6">
      <Toaster position="top-right" reverseOrder={false} />
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Order Management
          </h2>
          <p className="text-sm text-gray-500 mt-1">Track and manage customer orders</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live</span>
          </div>
          <div className="text-xs text-gray-400">
            {pagination?.totalCount || 0} orders
          </div>
          <Button
            onClick={() => setIsCreateDialogOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white shadow-sm h-9 text-xs"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Order
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-4 w-4 text-green-600" />
            <span className="text-xs font-medium text-gray-700">Filters</span>
          </div>

          <div className="space-y-4">
            {/* Main Search Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Order ID</label>
                <Input
                  placeholder="Enter order ID..."
                  value={searchFilter.orderUniqueId || ''}
                  onChange={(e) =>
                    setSearchFilter({ ...searchFilter, orderUniqueId: e.target.value })
                  }
                  className="h-7 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Customer</label>
                <Input
                  placeholder="Customer name..."
                  value={searchFilter.customerName || ''}
                  onChange={(e) =>
                    setSearchFilter({ ...searchFilter, customerName: e.target.value })
                  }
                  className="h-7 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Email</label>
                <Input
                  placeholder="Email address..."
                  value={searchFilter.customerEmail || ''}
                  onChange={(e) =>
                    setSearchFilter({ ...searchFilter, customerEmail: e.target.value })
                  }
                  className="h-7 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Mobile</label>
                <Input
                  placeholder="Mobile number..."
                  value={searchFilter.customerMobile || ''}
                  onChange={(e) =>
                    setSearchFilter({ ...searchFilter, customerMobile: e.target.value })
                  }
                  className="h-7 text-xs"
                />
              </div>
            </div>

            {/* Date Range Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">From Date</label>
                <DatePicker
                  value={searchFilter.deliveryDateFrom}
                  onChange={(date: string | undefined) =>
                    setSearchFilter({ ...searchFilter, deliveryDateFrom: date })
                  }
                  placeholder="Select start date"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">To Date</label>
                <DatePicker
                  value={searchFilter.deliveryDateTo}
                  onChange={(date: string | undefined) =>
                    setSearchFilter({ ...searchFilter, deliveryDateTo: date })
                  }
                  placeholder="Select end date"
                />
              </div>
            </div>

            {/* Action Section */}
            <div className="flex justify-between items-center pt-3 border-t border-gray-100">
              <div className="text-xs text-gray-500">
                {Object.keys(searchFilter).some(key => searchFilter[key as keyof OrderSearchFilter]) ? (
                  <span className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    {Object.keys(searchFilter).filter(key => searchFilter[key as keyof OrderSearchFilter]).length} filter(s) active
                  </span>
                ) : (
                  <span className="text-gray-400">No filters applied</span>
                )}
              </div>
              {Object.keys(searchFilter).some(key => searchFilter[key as keyof OrderSearchFilter]) && (
                <Button
                  onClick={handleClearFilters}
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1.5 text-xs h-7 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors"
                >
                  <X className="h-3 w-3" />
                  Clear All Filters
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      {pagination && (
        <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-3">
          <div className="flex items-center gap-6">
            <div className="text-sm text-gray-600">
              Showing <span className="font-medium text-gray-900">{orders.length}</span> of{' '}
              <span className="font-medium text-gray-900">{pagination.totalCount}</span> orders
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs text-gray-500">
              <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 text-xs">
                  <Columns3 className="mr-1.5 h-3.5 w-3.5" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    const labelMap: Record<string, string> = {
                      'order_unique_id': 'Order ID',
                      'customer_name': 'Customer',
                      'customer.name': 'Customer',
                      'customer_email': 'Email',
                      'customer.email': 'Email',
                      'customer_mobile_number': 'Mobile',
                      'customer.mobile_number': 'Mobile',
                      'delivery_date': 'Delivery Date',
                      'orderDateConfirmation_label': 'Status',
                      'orderDateConfirmation.label': 'Status',
                      'createdAt': 'Created',
                      'actions': 'Actions'
                    };
                    const columnLabel = labelMap[column.id] || column.id;
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {columnLabel}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
            <span className="text-xs text-gray-500">Show:</span>
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => handlePageSizeChange(Number(value))}
            >
              <SelectTrigger className="w-16 h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Orders Table */}
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="bg-gray-50 border-b border-gray-200">
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="font-medium text-gray-700 text-[10px] uppercase tracking-wide py-3 px-4">
                        {header.isPlaceholder ? null : (
                          <div
                            className={header.column.getCanSort() ? 'flex items-center cursor-pointer select-none' : ''}
                            onClick={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {header.column.getCanSort() && (
                              <span className="ml-2">
                                {header.column.getIsSorted() === 'asc' ? (
                                  <ArrowUp className="h-3 w-3" />
                                ) : header.column.getIsSorted() === 'desc' ? (
                                  <ArrowDown className="h-3 w-3" />
                                ) : (
                                  <ArrowUpDown className="h-3 w-3 opacity-50" />
                                )}
                              </span>
                            )}
                          </div>
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="text-center py-8">
                      Loading orders...
                    </TableCell>
                  </TableRow>
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="text-center py-8">
                      No orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row, index) => (
                    <TableRow key={row.id} className={`hover:bg-gray-50 transition-colors border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/20'}`}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-3 px-4 text-xs">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between py-2 px-4 bg-white rounded-lg border border-gray-200">
          <span className="text-xs text-gray-500">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(0)}
              disabled={!pagination.hasPreviousPage}
              className="h-7 w-7 p-0"
            >
              <ChevronsLeft className="h-3 w-3" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={!pagination.hasPreviousPage}
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-3 w-3" />
            </Button>
            <span className="px-2 text-xs font-medium text-gray-700">
              {pagination.currentPage}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={!pagination.hasNextPage}
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-3 w-3" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.totalPages - 1)}
              disabled={!pagination.hasNextPage}
              className="h-7 w-7 p-0"
            >
              <ChevronsRight className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Order Details</DialogTitle>
            <DialogDescription>
              Complete information about order #{selectedOrder?.order_unique_id}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Information */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Order ID</p>
                  <p className="text-sm font-semibold">{selectedOrder.order_unique_id}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Status</p>
                  <Badge className={`text-xs ${selectedOrder.orderDateConfirmation.label.toLowerCase().includes('confirmed by admin')
                    || selectedOrder.orderDateConfirmation.label.toLowerCase().includes('approved')
                    ? 'bg-green-100 text-green-600'
                    : selectedOrder.orderDateConfirmation.label.toLowerCase().includes('confirmed by customer')
                      ? 'bg-yellow-100 text-yellow-600'
                      : 'bg-red-500 text-white'
                    }`}>
                    {selectedOrder.orderDateConfirmation.label}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Delivery Date</p>
                  <p className="text-sm">
                    {selectedOrder.delivery_date
                      ? new Date(selectedOrder.delivery_date).toLocaleDateString()
                      : 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Created At</p>
                  <p className="text-sm">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
              </div>

              {/* Customer Information */}
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-green-600 rounded"></span>
                  Customer Information
                </h3>
                <div className="grid grid-cols-2 gap-4 p-4 border border-gray-200 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Name</p>
                    <p className="text-sm">{selectedOrder.customer.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Email</p>
                    <p className="text-sm">{selectedOrder.customer.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Mobile</p>
                    <p className="text-sm">{selectedOrder.customer.mobile_number}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">City</p>
                    <p className="text-sm">{selectedOrder.customer.address.city}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 font-medium">Address</p>
                    <p className="text-sm">
                      {selectedOrder.customer.address.address_line}, {selectedOrder.customer.address.city},
                      {selectedOrder.customer.address.district}
                      {selectedOrder.customer.address.pin_code && ` - ${selectedOrder.customer.address.pin_code}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Product Allocations */}
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-green-600 rounded"></span>
                  Product Allocations
                </h3>
                {selectedOrder.batchAllocations && selectedOrder.batchAllocations.length > 0 ? (
                  <div className="space-y-3">
                    {selectedOrder.batchAllocations.map((allocation) => (
                      <div key={allocation.id} className="p-4 border border-gray-200 rounded-lg hover:border-green-300 transition-colors">
                        <div className="flex items-start gap-4">
                          {allocation.product.image && (
                            <img
                              src={allocation.product.image.source_url}
                              alt={allocation.product.name}
                              className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="text-sm font-semibold">{allocation.product.name}</p>
                                <p className="text-xs text-gray-500">{allocation.product.description}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-semibold text-green-600">
                                  ₹{allocation.batch.price_per_kg}/kg
                                </p>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3 mt-3 text-xs">
                              <div className="bg-gray-50 p-2 rounded">
                                <p className="text-gray-500">Quantity</p>
                                <p className="font-semibold">{allocation.quantity_allocated} kg</p>
                              </div>
                              <div className="bg-gray-50 p-2 rounded">
                                <p className="text-gray-500">Batch Code</p>
                                <p className="font-semibold">{allocation.batch.batch_code}</p>
                              </div>
                              <div className="bg-gray-50 p-2 rounded">
                                <p className="text-gray-500">Total</p>
                                <p className="font-semibold text-green-600">
                                  ₹{(allocation.quantity_allocated * allocation.batch.price_per_kg).toFixed(2)}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-3 mt-2 text-xs text-gray-500">
                              <span>Batch Start: {new Date(allocation.batch.start_date).toLocaleDateString()}</span>
                              <span>•</span>
                              <span>Batch End: {new Date(allocation.batch.end_date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Total Summary */}
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold">Total Order Value:</span>
                        <span className="text-lg font-bold text-green-600">
                          ₹{selectedOrder.batchAllocations.reduce((total, allocation) =>
                            total + (allocation.quantity_allocated * allocation.batch.price_per_kg), 0
                          ).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-1 text-xs text-gray-600">
                        <span>Total Quantity:</span>
                        <span className="font-medium">
                          {selectedOrder.batchAllocations.reduce((total, allocation) =>
                            total + allocation.quantity_allocated, 0
                          )} kg
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-8 border border-gray-200 rounded-lg">
                    <p className="text-sm text-gray-500">No product allocations found for this order.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Alert Dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === 'approve' ? 'Approve Order' : 'Cancel Order'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === 'approve' ? (
                <>
                  Are you sure you want to approve order <strong>{confirmAction?.order.order_unique_id}</strong>?
                  <br />
                  <br />
                  This will confirm the order for the customer.
                </>
              ) : (
                <>
                  Are you sure you want to cancel order <strong>{confirmAction?.order.order_unique_id}</strong>?
                  <br />
                  <br />
                  This action will cancel the order and may affect stock allocations.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={confirming}>Cancel</AlertDialogCancel>
            <Button
              onClick={confirmAction?.type === 'approve' ? handleConfirmApprove : handleConfirmCancel}
              disabled={confirming}
              className={confirmAction?.type === 'cancel' ? 'bg-red-600 hover:bg-red-700 text-white' : 'text-white'}
            >
              {confirming ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {confirmAction?.type === 'approve' ? 'Approving...' : 'Cancelling...'}
                </>
              ) : (
                confirmAction?.type === 'approve' ? 'Approve' : 'Cancel Order'
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Order Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
        setIsCreateDialogOpen(open);
        if (!open) resetNewOrderForm();
      }}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create New Order</DialogTitle>
            <DialogDescription>
              Create an order on behalf of a customer
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Customer Information */}
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-green-600 rounded"></span>
                Customer Information
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName" className="text-xs font-medium text-gray-700">
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="customerName"
                    placeholder="Customer name"
                    value={newOrderForm.customer.name}
                    onChange={(e) => setNewOrderForm({
                      ...newOrderForm,
                      customer: { ...newOrderForm.customer, name: e.target.value }
                    })}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerMobile" className="text-xs font-medium text-gray-700">
                    Mobile <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="customerMobile"
                    placeholder="Mobile number"
                    value={newOrderForm.customer.mobile}
                    onChange={(e) => setNewOrderForm({
                      ...newOrderForm,
                      customer: { ...newOrderForm.customer, mobile: e.target.value }
                    })}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail" className="text-xs font-medium text-gray-700">
                    Email
                  </Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    placeholder="Email address"
                    value={newOrderForm.customer.email}
                    onChange={(e) => setNewOrderForm({
                      ...newOrderForm,
                      customer: { ...newOrderForm.customer, email: e.target.value }
                    })}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-green-600 rounded"></span>
                Delivery Address
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="addressLine1" className="text-xs font-medium text-gray-700">
                    Address Line <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="addressLine1"
                    placeholder="Street address"
                    value={newOrderForm.address.addressLine1}
                    onChange={(e) => setNewOrderForm({
                      ...newOrderForm,
                      address: { ...newOrderForm.address, addressLine1: e.target.value }
                    })}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-xs font-medium text-gray-700">
                    City <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="city"
                    placeholder="City"
                    value={newOrderForm.address.city}
                    onChange={(e) => setNewOrderForm({
                      ...newOrderForm,
                      address: { ...newOrderForm.address, city: e.target.value }
                    })}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district" className="text-xs font-medium text-gray-700">
                    District <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="district"
                    placeholder="District"
                    value={newOrderForm.address.district}
                    onChange={(e) => setNewOrderForm({
                      ...newOrderForm,
                      address: { ...newOrderForm.address, district: e.target.value }
                    })}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pinCode" className="text-xs font-medium text-gray-700">
                    Pin Code <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="pinCode"
                    placeholder="Pin code"
                    value={newOrderForm.address.pinCode}
                    onChange={(e) => setNewOrderForm({
                      ...newOrderForm,
                      address: { ...newOrderForm.address, pinCode: e.target.value }
                    })}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Products */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <span className="w-1 h-4 bg-green-600 rounded"></span>
                  Products <span className="text-red-500">*</span>
                </h3>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addProductItem}
                  className="h-7 text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add Product
                </Button>
              </div>
              <div className="space-y-3">
                {newOrderForm.items.map((item, index) => (
                  <div key={index} className="flex items-end gap-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="flex-1 space-y-2">
                      <Label className="text-xs font-medium text-gray-700">Product</Label>
                      <Select
                        value={item.productId.toString()}
                        onValueChange={(value) => updateProductItem(index, 'productId', parseInt(value))}
                      >
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id.toString()}>
                              {product.name} - ₹{product.price_per_kg}/kg
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-32 space-y-2">
                      <Label className="text-xs font-medium text-gray-700">Quantity (kg)</Label>
                      <Input
                        type="number"
                        min="0.1"
                        step="0.1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => updateProductItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="h-9 text-sm"
                      />
                    </div>
                    {newOrderForm.items.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => removeProductItem(index)}
                        className="h-9 px-3"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Date */}
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-green-600 rounded"></span>
                Delivery Details
              </h3>
              <div className="space-y-2">
                <Label htmlFor="deliveryDate" className="text-xs font-medium text-gray-700">
                  Maximum Delivery Date <span className="text-red-500">*</span>
                </Label>
                <DatePicker
                  value={newOrderForm.maxDateRequired}
                  onChange={(date) => setNewOrderForm({ ...newOrderForm, maxDateRequired: date || '' })}
                  placeholder="Select delivery date"
                />
                <p className="text-xs text-gray-500">
                  The system will try to deliver by this date or suggest the earliest possible date
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false);
                resetNewOrderForm();
              }}
              disabled={creating}
              className="h-9 text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateOrder}
              disabled={creating}
              className="bg-green-600 hover:bg-green-700 h-9 text-sm"
            >
              {creating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Order'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrderManagement;
