import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  type SortingState
} from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Filter,
  X,
  ChevronDown,
  Check,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '../../ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '../../ui/alert-dialog';
import {
  Card,
  CardContent,
} from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Badge } from '../../ui/badge';
import { Toaster, toast } from 'react-hot-toast';

// New hooks
import { useStockBatches } from '../../../hooks/useStockBatches';
import { useProducts } from '../../../hooks/useProducts';

// Types
import type { StockBatch, StockBatchCreatePayload, StockBatchUpdatePayload } from '../../../interfaces/StockBatch.interface';
import { Loader2, Box, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowUpDown } from 'lucide-react';

const defaultForm = {
  id: undefined as number | undefined,
  fk_id_product: '' as any,
  quantity_produced: '' as any,
  quantity_allocated: '' as any,
  start_date: '',
  end_date: '',
  price_per_kg: '' as any,
  batch_code: ''
};

const StockBatchManagement: React.FC = () => {
  // Hooks
  const {
    batches,
    totalCount,
    loading: batchesLoading,
    saving: batchesSaving,
    fetchBatches,
    createStockBatch,
    updateStockBatch,
    deleteStockBatch
  } = useStockBatches();

  const {
    products,
    fetchProducts: loadProducts
  } = useProducts();

  // Local state
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(defaultForm);
  const [showDialog, setShowDialog] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);

  // Validation function
  const validateForm = () => {
    if (!form.start_date || !form.end_date) {
      toast.error('Start date and End date are required');
      return false;
    }

    const startDate = new Date(form.start_date);
    const endDate = new Date(form.end_date);

    if (startDate >= endDate) {
      toast.error('Start date must be before End date');
      return false;
    }

    if (Number(form.quantity_produced) <= 0) {
      toast.error('Quantity produced must be greater than 0');
      return false;
    }

    if (Number(form.price_per_kg) <= 0) {
      toast.error('Price per kg must be greater than 0');
      return false;
    }

    return true;
  };

  // Filter states
  const [filters, setFilters] = useState({
    batchCode: '',
    productIds: [] as number[],
    fromStartDate: '',
    toStartDate: '',
    fromEndDate: '',
    toEndDate: ''
  });

  // Product dropdown state
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const productDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (productDropdownRef.current && !productDropdownRef.current.contains(event.target as Node)) {
        setShowProductDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const canSave = useMemo(() => {
    if (form.id) {
      // For update, at least one field should be provided
      return (
        (form.quantity_produced && Number(form.quantity_produced) > 0) ||
        (form.quantity_allocated && Number(form.quantity_allocated) >= 0) ||
        form.end_date ||
        form.fk_id_product
      ) && !batchesSaving;
    } else {
      // For create, all fields are required
      return (
        form.fk_id_product &&
        form.quantity_produced &&
        Number(form.quantity_produced) > 0 &&
        form.start_date &&
        form.end_date &&
        form.price_per_kg &&
        Number(form.price_per_kg) > 0 &&
        !batchesSaving
      );
    }
  }, [form, batchesSaving]);

  // Load Initial Data
  useEffect(() => {
    loadProducts({ limit: 1000, onlyActive: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch batches when filters/pagination change
  const refreshData = () => {
    fetchBatches({
      batchCode: filters.batchCode || undefined,
      productIds: filters.productIds.length > 0 ? filters.productIds : undefined,
      fromStartDate: filters.fromStartDate || undefined,
      toStartDate: filters.toStartDate || undefined,
      fromEndDate: filters.fromEndDate || undefined,
      toEndDate: filters.toEndDate || undefined,
      limit,
      offset: (page - 1) * limit,
      onlyActive: true,
    }, sorting);
  };

  useEffect(() => {
    refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, page, sorting]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      refreshData();
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);


  function onEdit(batch: StockBatch) {
    setForm({
      id: batch.id,
      fk_id_product: batch.fk_id_product,
      quantity_produced: batch.quantity_produced,
      quantity_allocated: batch.quantity_allocated,
      start_date: new Date(batch.start_date).toISOString().split('T')[0],
      end_date: new Date(batch.end_date).toISOString().split('T')[0],
      price_per_kg: batch.price_per_kg,
      batch_code: batch.batch_code
    });
    setShowDialog(true);
  }

  function onReset() {
    setForm(defaultForm);
  }

  async function confirmDelete() {
    if (pendingDeleteId == null) return;
    setDeleting(true); // Set immediately to prevent dialog from closing
    const success = await deleteStockBatch(pendingDeleteId);
    setDeleting(false);
    if (success) {
      setPendingDeleteId(null);
      setConfirmOpen(false);
      if (form.id === pendingDeleteId) onReset();
      refreshData();
    }
    // Don't close on error - dialog stays open to show error toast
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    if (!validateForm()) return;

    let success = false;

    if (form.id) {
      // Update
      const payload: StockBatchUpdatePayload = {};
      if (form.fk_id_product) payload.fk_id_product = Number(form.fk_id_product);
      if (form.quantity_produced) payload.quantity_produced = Number(form.quantity_produced);
      if (form.quantity_allocated !== undefined && form.quantity_allocated !== '') {
        payload.quantity_allocated = Number(form.quantity_allocated);
      }
      if (form.end_date) payload.end_date = form.end_date;

      success = await updateStockBatch(form.id, payload);
    } else {
      // Create
      const payload: StockBatchCreatePayload = {
        fk_id_product: Number(form.fk_id_product),
        quantity_produced: Number(form.quantity_produced),
        start_date: form.start_date,
        end_date: form.end_date,
        price_per_kg: Number(form.price_per_kg)
      };
      success = await createStockBatch(payload);
    }

    if (success) {
      onReset();
      setShowDialog(false);
      refreshData();
    }
  }

  const columns: ColumnDef<StockBatch>[] = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => (
          <div className="font-mono text-sm font-medium text-gray-600">
            #{row.original.id}
          </div>
        )
      },
      {
        accessorKey: 'batch_code',
        header: 'Batch Code',
        cell: ({ row }) => (
          <div className="font-mono text-sm font-semibold text-gray-900">
            {row.original.batch_code}
          </div>
        )
      },
      {
        accessorKey: 'product',
        header: ({ column }) => {
          const sorted = column.getIsSorted();
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(sorted === 'asc', true)}
              className="-ml-4 hover:bg-transparent"
            >
              Product
              {sorted === 'asc' ? (
                <ArrowUp className="ml-2 h-4 w-4" />
              ) : sorted === 'desc' ? (
                <ArrowDown className="ml-2 h-4 w-4" />
              ) : (
                <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />
              )}
            </Button>
          );
        },
        cell: ({ row }) => {
          const product = row.original.product;
          return (
            <div className="flex flex-col gap-1 max-w-xs">
              <div className="font-semibold text-gray-900">
                {product?.name || `Product #${row.original.fk_id_product}`}
              </div>
              {product?.description && (
                <div className="text-sm text-gray-500 line-clamp-1">
                  {product.description}
                </div>
              )}
            </div>
          );
        }
      },
      {
        accessorKey: 'quantity_produced',
        header: 'Produced (Kg)',
        cell: ({ row }) => (
          <div className="font-semibold text-gray-900">
            {row.original.quantity_produced.toFixed(2)}
          </div>
        )
      },
      {
        accessorKey: 'quantity_allocated',
        header: 'Allocated (Kg)',
        cell: ({ row }) => {
          const allocated = row.original.quantity_allocated;
          const produced = row.original.quantity_produced;
          const percentage = produced > 0 ? (allocated / produced) * 100 : 0;
          return (
            <div className="flex flex-col gap-1">
              <div className="font-semibold text-gray-900">
                {allocated.toFixed(2)}
              </div>
              <div className="text-xs text-gray-500">
                {percentage.toFixed(0)}% of total
              </div>
            </div>
          );
        }
      },
      {
        accessorKey: 'quantity_available',
        header: 'Available (Kg)',
        cell: ({ row }) => {
          const available = row.original.quantity_produced - row.original.quantity_allocated;
          const isLow = available < row.original.quantity_produced * 0.2;
          return (
            <div className={`font-semibold ${isLow ? 'text-amber-600' : 'text-green-600'}`}>
              {available.toFixed(2)}
            </div>
          );
        }
      },
      {
        accessorKey: 'price_per_kg',
        header: ({ column }) => {
          const sorted = column.getIsSorted();
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(sorted === 'asc', true)}
              className="-ml-4 hover:bg-transparent"
            >
              Price/Kg
              {sorted === 'asc' ? (
                <ArrowUp className="ml-2 h-4 w-4" />
              ) : sorted === 'desc' ? (
                <ArrowDown className="ml-2 h-4 w-4" />
              ) : (
                <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />
              )}
            </Button>
          );
        },
        cell: ({ row }) => (
          <div className="font-semibold text-gray-900">
            ₹{row.original.price_per_kg.toFixed(2)}
          </div>
        )
      },
      {
        accessorKey: 'end_date',
        header: ({ column }) => {
          const sorted = column.getIsSorted();
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(sorted === 'asc', true)}
              className="-ml-4 hover:bg-transparent"
            >
              End Date
              {sorted === 'asc' ? (
                <ArrowUp className="ml-2 h-4 w-4" />
              ) : sorted === 'desc' ? (
                <ArrowDown className="ml-2 h-4 w-4" />
              ) : (
                <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />
              )}
            </Button>
          );
        },
        cell: ({ row }) => {
          const endDate = new Date(row.original.end_date);
          return (
            <div className="flex flex-col gap-1">
              <div className={`text-sm font-medium text-gray-900`}>
                {endDate.toLocaleDateString('en-IN')}
              </div>
            </div>
          );
        }
      },
      {
        accessorKey: 'is_active',
        header: 'Status',
        cell: ({ row }) => (
          <Badge
            variant={row.original.is_active ? 'default' : 'secondary'}
            className={row.original.is_active ? 'bg-green-100 text-green-700 hover:bg-green-100 border-0' : 'bg-gray-100 text-gray-600 border-0'}
          >
            {row.original.is_active ? 'Active' : 'Inactive'}
          </Badge>
        )
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(row.original)}
              disabled={batchesSaving}
              className="h-7 w-7 p-0 hover:bg-gray-50 text-gray-600"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setPendingDeleteId(row.original.id);
                setConfirmOpen(true);
              }}
              disabled={batchesSaving}
              className="h-7 w-7 p-0 hover:bg-red-50 text-gray-600 hover:text-red-600 hover:border-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )
      }
    ],
    [batchesSaving]
  );

  const table = useReactTable({
    data: batches,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    manualPagination: true,
    manualSorting: true, // Server handles sorting
    pageCount: Math.ceil(totalCount / limit),
    state: {
      sorting,
      pagination: {
        pageIndex: page - 1,
        pageSize: limit
      }
    }
  });

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="space-y-6">
      <Toaster position="top-right" reverseOrder={false} />

      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Stock Batch Management
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage production batches and inventory allocation</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span>Inventory</span>
          </div>
          <Button
            onClick={() => { setForm(defaultForm); setShowDialog(true); }}
            className="bg-green-600 hover:bg-green-700 text-white shadow-sm h-9 text-xs"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Batch
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-4 w-4 text-green-600" />
            <span className="text-xs font-medium text-gray-700">Filters</span>
          </div>

          <div className="space-y-4">
            {/* First Row - Batch Code and Product */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Batch Code</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                  <Input
                    placeholder="Search by batch code..."
                    value={filters.batchCode}
                    onChange={(e) => setFilters({ ...filters, batchCode: e.target.value })}
                    className="pl-9 h-9 text-xs border-gray-200 focus:border-green-500 focus:ring-green-500/10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Product</Label>
                <div className="relative" ref={productDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setShowProductDropdown(!showProductDropdown)}
                    className="w-full h-9 px-3 py-2 text-left text-xs border border-gray-200 rounded-md bg-white hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/10 focus:border-green-500 flex items-center justify-between transition-colors"
                  >
                    <span className="text-gray-900 truncate">
                      {filters.productIds.length === 0
                        ? 'All Products'
                        : `${filters.productIds.length} selected`}
                    </span>
                    <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${showProductDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {showProductDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      <div className="p-2">
                        <button
                          type="button"
                          onClick={() => setFilters({ ...filters, productIds: [] })}
                          className="w-full px-3 py-2 text-left text-xs hover:bg-gray-50 rounded flex items-center gap-2"
                        >
                          <div className={`w-3.5 h-3.5 border rounded flex items-center justify-center ${filters.productIds.length === 0
                            ? 'border-green-600 bg-green-600'
                            : 'border-gray-300'
                            }`}>
                            {filters.productIds.length === 0 && <Check className="h-2.5 w-2.5 text-white" />}
                          </div>
                          <span className="font-medium">All Products</span>
                        </button>
                      </div>
                      <div className="border-t border-gray-100"></div>
                      <div className="p-2 space-y-1">
                        {products.map((product) => {
                          const isSelected = filters.productIds.includes(product.id);
                          return (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => {
                                const newProductIds = isSelected
                                  ? filters.productIds.filter(id => id !== product.id)
                                  : [...filters.productIds, product.id];
                                setFilters({ ...filters, productIds: newProductIds });
                              }}
                              className="w-full px-3 py-2 text-left text-xs hover:bg-gray-50 rounded flex items-center gap-2"
                            >
                              <div className={`w-3.5 h-3.5 border rounded flex items-center justify-center ${isSelected
                                ? 'border-green-600 bg-green-600'
                                : 'border-gray-300'
                                }`}>
                                {isSelected && <Check className="h-2.5 w-2.5 text-white" />}
                              </div>
                              <span className="flex-1 truncate">{product.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                {filters.productIds.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {filters.productIds.map(productId => {
                      const product = products.find(p => p.id === productId);
                      return product ? (
                        <Badge
                          key={productId}
                          variant="secondary"
                          className="bg-green-50 text-green-700 hover:bg-green-100 pr-1 text-[10px] border-green-200 border"
                        >
                          <span className="mr-1">{product.name}</span>
                          <button
                            type="button"
                            onClick={() => setFilters({
                              ...filters,
                              productIds: filters.productIds.filter(id => id !== productId)
                            })}
                            className="hover:text-green-900"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Second Row - Start Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Start Date From</Label>
                <Input
                  type="date"
                  value={filters.fromStartDate}
                  onChange={(e) => setFilters({ ...filters, fromStartDate: e.target.value })}
                  className="h-9 text-xs border-gray-200 focus:border-green-500 focus:ring-green-500/10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Start Date To</Label>
                <Input
                  type="date"
                  value={filters.toStartDate}
                  onChange={(e) => setFilters({ ...filters, toStartDate: e.target.value })}
                  className="h-9 text-xs border-gray-200 focus:border-green-500 focus:ring-green-500/10"
                />
              </div>
            </div>

            {/* Third Row - End Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">End Date From</Label>
                <Input
                  type="date"
                  value={filters.fromEndDate}
                  onChange={(e) => setFilters({ ...filters, fromEndDate: e.target.value })}
                  className="h-9 text-xs border-gray-200 focus:border-green-500 focus:ring-green-500/10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">End Date To</Label>
                <Input
                  type="date"
                  value={filters.toEndDate}
                  onChange={(e) => setFilters({ ...filters, toEndDate: e.target.value })}
                  className="h-9 text-xs border-gray-200 focus:border-green-500 focus:ring-green-500/10"
                />
              </div>
            </div>

            {/* Action Row */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilters({
                    batchCode: '',
                    productIds: [],
                    fromStartDate: '',
                    toStartDate: '',
                    fromEndDate: '',
                    toEndDate: ''
                  });
                }}
                className="h-8 text-xs border-gray-200 hover:bg-gray-50 text-gray-600"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-3">
        <div className="flex items-center gap-6">
          <div className="text-sm text-gray-600">
            Showing <span className="font-medium text-gray-900">{batches.length}</span> of{' '}
            <span className="font-medium text-gray-900">{totalCount}</span> batches
          </div>
        </div>
      </div>

      {/* Table */}
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="font-medium text-left text-gray-700 text-[10px] uppercase tracking-wide py-3 px-4 h-auto"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {batchesLoading ? (
                  <tr>
                    <td colSpan={columns.length} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Loader2 className="h-8 w-8 animate-spin text-green-500" />
                        <p className="text-xs text-gray-500 font-medium">Loading batches...</p>
                      </div>
                    </td>
                  </tr>
                ) : batches.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-2 py-8">
                        <div className="p-3 bg-gray-100 rounded-full">
                          <Box className="h-8 w-8 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">No batches found</p>
                          <p className="text-xs text-gray-500 mt-1">Adjust filters or create a new batch</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row, index) => (
                    <tr
                      key={row.id}
                      className={`hover:bg-gray-50 transition-colors border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/20'}`}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3 text-xs">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between py-2 px-4 bg-white rounded-lg border border-gray-200">
          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="h-7 w-7 p-0"
            >
              <ChevronsLeft className="h-3 w-3" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-3 w-3" />
            </Button>
            <span className="px-2 text-xs font-medium text-gray-700">
              {page}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-3 w-3" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="h-7 w-7 p-0"
            >
              <ChevronsRight className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Forms */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Stock Batch' : 'Create Stock Batch'}</DialogTitle>
            <DialogDescription>
              {form.id ? 'Update the details of the stock batch.' : 'Enter the details for the new stock batch.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product">Product</Label>
                <select
                  id="product"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={form.fk_id_product}
                  onChange={(e) => setForm({ ...form, fk_id_product: e.target.value })}
                  disabled={!!form.id} // Cannot change product once created usually
                  required
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity_produced">Quantity Produced (Kg)</Label>
                <Input
                  id="quantity_produced"
                  type="number"
                  value={form.quantity_produced}
                  onChange={(e) => setForm({ ...form, quantity_produced: e.target.value })}
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_per_kg">Price per Kg (₹)</Label>
                <Input
                  id="price_per_kg"
                  type="number"
                  value={form.price_per_kg}
                  onChange={(e) => setForm({ ...form, price_per_kg: e.target.value })}
                  placeholder="0.00"
                  step="0.01"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={batchesSaving}>{batchesSaving ? 'Saving...' : 'Save'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => {
        // Prevent closing while deleting
        if (!deleting && !batchesSaving && !open) {
          setConfirmOpen(false);
          setPendingDeleteId(null);
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the stock batch.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting || batchesSaving}>Cancel</AlertDialogCancel>
            <Button
              onClick={confirmDelete}
              disabled={deleting || batchesSaving}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {(deleting || batchesSaving) ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
};

export default StockBatchManagement;
