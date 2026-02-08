import React, { useEffect, useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  type SortingState,
  type VisibilityState
} from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Columns3,
  Filter,
  ImageIcon
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '../../ui/dialog';
import {
  AlertDialog,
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
import { Textarea } from '../../ui/textarea';
import { Badge } from '../../ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../ui/table';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../../ui/dropdown-menu';
import { toast, Toaster } from 'react-hot-toast';
import { useProducts } from '../../../hooks/useProducts';
import type { Product } from '../../../api/Product';
import axiosInstance from '../../../api/axiosConfig';

const defaultForm = {
  id: undefined as number | undefined,
  name: '',
  description: '',
  price_per_kg: '' as any,
  imageFile: null as File | null,
  imagePreviewUrl: '',
  downloadedImageFile: null as File | null // Store the image downloaded from Supabase
};

const ProductManagement: React.FC = () => {
  // New Hook
  const {
    products,
    totalCount,
    loading,
    saving,
    fetchProducts,
    saveProduct,
    deleteProduct
  } = useProducts();

  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(defaultForm);
  const [showDialog, setShowDialog] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const canSave = useMemo(() => {
    return (
      form.name.trim().length > 0 &&
      form.description.trim().length > 0 &&
      String(form.price_per_kg).trim().length > 0 &&
      (!!form.id || !!form.imageFile || !!form.imagePreviewUrl) &&
      !saving
    );
  }, [form, saving]);

  // Load Initial Data
  useEffect(() => {
    fetchProducts({ q, limit, offset: (page - 1) * limit }); // Initial load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchProducts({ q, limit, offset: (page - 1) * limit });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    fetchProducts({ q, limit, offset: (page - 1) * limit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, page, sorting]);


  async function onEdit(p: Product) {
    console.log('Editing product:', p);
    console.log('Image URL:', p.image?.source_url);

    // Check if image URL is a public Supabase URL or needs backend proxy
    let imagePreviewUrl = '';
    if (p.image?.source_url) {
      if (p.image.source_url.includes('http')) {
        // Direct public URL from Supabase
        imagePreviewUrl = p.image.source_url;
        console.log('Using public Supabase URL for preview');
      } else {
        // Storage path - use backend proxy
        imagePreviewUrl = `${axiosInstance.defaults.baseURL}/product/${p.id}/image`;
        console.log('Using backend proxy for preview');
      }
    }

    // Set form data
    setForm({
      id: p.id,
      name: p.name || '',
      description: p.description || '',
      price_per_kg: p.price_per_kg ?? '',
      imageFile: null,
      imagePreviewUrl: imagePreviewUrl,
      downloadedImageFile: null
    });
    setShowDialog(true);

    // For public URLs, no need to download - browser will fetch directly
    // For backend proxy URLs, download only if needed for re-upload
    // (Currently not needed as we send new file on update)
  }

  function onReset() {
    setForm(defaultForm);
  }

  async function confirmDelete() {
    if (pendingDeleteId == null) return;
    setDeleting(true); // Set immediately to prevent dialog from closing
    const success = await deleteProduct(pendingDeleteId);
    setDeleting(false);
    if (success) {
      if (form.id === pendingDeleteId) onReset();
      setPendingDeleteId(null);
      setConfirmOpen(false);
      fetchProducts({ q, limit, offset: (page - 1) * limit });
    }
    // Don't close on error - dialog stays open to show error toast
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave) return;

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    fd.append('price_per_kg', String(form.price_per_kg));

    // Only append image if a new file is selected
    if (form.imageFile) {
      fd.append('image', form.imageFile);
      console.log('Uploading new image:', form.imageFile.name);
    } else if (form.id) {
      console.log('No new image selected, keeping existing image');
    }

    const success = await saveProduct(fd, form.id);

    if (success) {
      await fetchProducts({ q, limit, offset: (page - 1) * limit });
      onReset();
      setShowDialog(false);
    }
  }

  const columns: ColumnDef<Product>[] = useMemo(
    () => [
      {
        accessorKey: 'image',
        header: 'Image',
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            {row.original.image?.source_url ? (
              <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <img
                  src={row.original.image.source_url.includes('http')
                    ? row.original.image.source_url
                    : `${axiosInstance.defaults.baseURL}/product/${row.original.id}/image`}
                  alt={row.original.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to placeholder on error
                    e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="%23ccc" stroke-width="2"%3E%3Crect x="3" y="3" width="18" height="18" rx="2" /%3E%3Ccircle cx="8.5" cy="8.5" r="1.5" /%3E%3Cpath d="m21 15-5-5L5 21" /%3E%3C/svg%3E';
                  }}
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center">
                <ImageIcon className="h-5 w-5 text-gray-400" />
              </div>
            )}
          </div>
        )
      },
      {
        accessorKey: 'name',
        header: ({ column }) => {
          const sorted = column.getIsSorted();
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(sorted === 'asc', true)}
              className="-ml-4 hover:bg-transparent"
            >
              Product Name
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
          <div className="flex flex-col gap-1 max-w-xs">
            <div className="font-semibold text-gray-900 flex items-center gap-2">
              {row.original.name}
              {row.original.is_active && <div className="w-2 h-2 rounded-full bg-green-500" />}
            </div>
            <div className="text-sm text-gray-500 line-clamp-2">
              {row.original.description}
            </div>
          </div>
        )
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
              Price per Kg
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
        enableHiding: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(row.original)}
              disabled={saving}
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
              disabled={saving}
              className="h-7 w-7 p-0 hover:bg-red-50 text-gray-600 hover:text-red-600 hover:border-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )
      }
    ],
    [saving]
  );

  const table = useReactTable({
    data: products,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: true,
    manualSorting: true, // Server handles sorting
    pageCount: Math.ceil(totalCount / limit),
    state: {
      sorting,
      columnVisibility,
      pagination: {
        pageIndex: page - 1,
        pageSize: limit
      }
    }
  });

  const totalPages = Math.ceil(totalCount / limit);

  return (
    <div className="space-y-2">
      <Toaster position='top-right' reverseOrder={false} />

      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Product Management
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage your product catalog</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span>Catalog</span>
          </div>
          <Button
            onClick={() => { setForm(defaultForm); setShowDialog(true); }}
            className="bg-green-600 hover:bg-green-700 text-white shadow-sm h-9 text-xs"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Product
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

          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <Input
                placeholder="Search products..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pl-9 h-9 text-xs border-gray-200 focus:border-green-500 focus:ring-green-500/10"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 whitespace-nowrap">
                Show:
              </span>
              <select
                value={limit}
                onChange={(e) => {
                  setPage(1);
                  setLimit(parseInt(e.target.value, 10));
                }}
                className="h-9 rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-gray-900 outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/10"
              >
                {[5, 10, 15, 20, 25].map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary & Columns */}
      <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-3">
        <div className="flex items-center gap-6">
          <div className="text-sm text-gray-600">
            Showing <span className="font-medium text-gray-900">{products.length}</span> of{' '}
            <span className="font-medium text-gray-900">{totalCount}</span> products
          </div>
        </div>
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
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize text-xs"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id === 'price_per_kg' ? 'Price per Kg' :
                      column.id === 'is_active' ? 'Status' :
                        column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Products Table */}
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="bg-gray-50 border-b border-gray-200">
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="font-medium text-gray-700 text-[10px] uppercase tracking-wide py-3 px-4 h-auto"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Loader2 className="h-8 w-8 animate-spin text-green-500" />
                        <p className="text-xs text-gray-500 font-medium">Loading products...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-2 py-8">
                        <div className="p-3 bg-gray-100 rounded-full">
                          <Package className="h-8 w-8 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">No products found</p>
                          <p className="text-xs text-gray-500 mt-1">Start by creating your first product</p>
                        </div>
                        {q && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setQ('')}
                            className="mt-2 h-7 text-xs border-gray-200"
                          >
                            Clear search
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row, index) => (
                    <TableRow
                      key={row.id}
                      className={`hover:bg-gray-50 transition-colors border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/20'}`}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="px-4 py-3 text-xs">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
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

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => {
        // Prevent closing dialog while saving
        if (!saving) {
          setShowDialog(open);
          if (!open) {
            onReset();
          }
        }
      }}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-white border-gray-200 p-0 gap-0 shadow-xl transition-all duration-200">
          <DialogHeader className="bg-gray-50/50 p-6 border-b border-gray-100">
            <DialogTitle className="flex items-center gap-3 text-xl font-semibold text-gray-900 tracking-tight">
              {form.id ? (
                <>
                  <div className="p-2 bg-green-50 rounded-lg ring-1 ring-green-100 shadow-sm">
                    <Pencil className="h-5 w-5 text-green-700" />
                  </div>
                  Update Product
                </>
              ) : (
                <>
                  <div className="p-2 bg-green-50 rounded-lg ring-1 ring-green-100 shadow-sm">
                    <Plus className="h-5 w-5 text-green-700" />
                  </div>
                  Create New Product
                </>
              )}
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-sm ml-12">
              {form.id
                ? 'Update the details of your existing product.'
                : 'Fill in the information to add a new product to your catalog.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="flex flex-col">
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-700 text-sm font-medium">
                  Product Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Premium Organic Vermicompost"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="h-10 text-sm border-gray-200 focus:border-green-600 focus:ring-4 focus:ring-green-600/10 rounded-lg transition-all duration-200 placeholder:text-gray-400 text-gray-900"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-700 text-sm font-medium">
                  Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe your product properties and benefits..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  rows={4}
                  className="min-h-[100px] text-sm border-gray-200 focus:border-green-600 focus:ring-4 focus:ring-green-600/10 rounded-lg transition-all duration-200 placeholder:text-gray-400 text-gray-900 resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price" className="text-gray-700 text-sm font-medium">
                  Price per Kg (₹) <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">₹</span>
                  </div>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={form.price_per_kg}
                    onChange={(e) => setForm({ ...form, price_per_kg: e.target.value })}
                    required
                    className="pl-7 h-10 text-sm border-gray-200 focus:border-green-600 focus:ring-4 focus:ring-green-600/10 rounded-lg transition-all duration-200 font-medium text-gray-900"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="image" className="text-gray-700 text-sm font-medium">
                  Product Image {!form.id && <span className="text-red-500">*</span>}
                </Label>
                <p className="text-xs text-gray-500">Maximum file size: 5MB. Recommended formats: JPG, PNG, WebP</p>

                <div className="grid grid-cols-1 gap-4">
                  <div className="flex items-center gap-4">
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          const file = e.target.files[0];

                          // Validate file size (5MB limit)
                          const maxSize = 5 * 1024 * 1024; // 5MB
                          if (file.size > maxSize) {
                            toast.error(`Image size must be less than 5MB. Selected file is ${(file.size / (1024 * 1024)).toFixed(2)}MB`);
                            e.target.value = ''; // Clear the input
                            return;
                          }

                          const previewUrl = URL.createObjectURL(file);
                          setForm({
                            ...form,
                            imageFile: file,
                            imagePreviewUrl: previewUrl,
                            downloadedImageFile: null
                          });
                        }
                      }}
                      required={!form.id}
                      className="flex-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 transition-all cursor-pointer border-gray-200"
                    />
                  </div>

                  {form.imagePreviewUrl && (
                    <div className="relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-50 shadow-sm transition-all hover:shadow-md">
                      <div className="flex items-center gap-2 p-2 bg-white border-b border-gray-100">
                        <div className={`w-2 h-2 rounded-full ${form.imageFile ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                        <span className="text-xs font-medium text-gray-600">
                          {form.imageFile ? 'New Image Selected' : 'Current Image'}
                        </span>
                      </div>
                      <div className="relative aspect-video bg-gray-100 flex items-center justify-center overflow-hidden">
                        <img
                          src={form.imagePreviewUrl}
                          alt="Preview"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DialogFooter className="p-6 bg-gray-50/50 border-t border-gray-100 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDialog(false)}
                className="h-10 px-6 text-sm font-medium border-gray-200 hover:bg-white hover:text-gray-900 hover:border-gray-300 transition-all duration-200"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="h-10 px-6 text-sm font-medium bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  form.id ? 'Save Changes' : 'Create Product'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => {
        // Prevent closing while deleting
        if (!deleting && !saving && !open) {
          setConfirmOpen(false);
          setPendingDeleteId(null);
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the product.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting || saving}>Cancel</AlertDialogCancel>
            <Button
              onClick={confirmDelete}
              disabled={deleting || saving}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {(deleting || saving) ? (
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

export default ProductManagement;