import { useState, useCallback } from 'react';
import { fetchProducts as fetchProductsApi, type Product, type ProductFilters } from '../api/Product';
import axiosInstance from '../api/axiosConfig';
import { toast } from 'react-hot-toast';

export const useProducts = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = useCallback(async (filters: ProductFilters) => {
        setLoading(true);
        setError(null);
        try {
            const [listRes, countRes] = await Promise.all([
                fetchProductsApi(filters),
                axiosInstance.get('/product/count', { params: { q: filters.q } })
            ]);

            if (listRes.success || listRes.data) {
                // Handle different response structures if needed, usually it's in data
                setProducts(listRes.data || []);
            }

            if (countRes.data?.success || countRes.data?.data) {
                setTotalCount(countRes.data?.data?.count || 0);
            }

        } catch (err: any) {
            console.error('Error fetching products:', err);
            // const msg = err.response?.data?.message || err.message || 'Failed to fetch products';
            // toast.error(msg);
            // setProducts([]);
            // Silent fail or minimal error for fetch to avoid spamming toast on typing
        } finally {
            setLoading(false);
        }
    }, []);

    const deleteProduct = async (id: number) => {
        setSaving(true);
        try {
            await axiosInstance.delete(`/product/${id}`);
            return true;
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to delete product';
            toast.error(msg);
            return false;
        } finally {
            setSaving(false);
        }
    };

    const saveProduct = async (formData: FormData, id?: number) => {
        setSaving(true);
        try {
            if (id) {
                await axiosInstance.put(`/product/${id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Product updated successfully!');
            } else {
                await axiosInstance.post(`/product`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Product created successfully!');
            }
            return true;
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to save product';
            toast.error(msg);
            return false;
        } finally {
            setSaving(false);
        }
    };

    return {
        products,
        totalCount,
        loading,
        saving,
        error,
        fetchProducts,
        deleteProduct,
        saveProduct
    };
};
