import { useState, useCallback } from 'react';
import {
    fetchStockBatches,
    countStockBatches,
    createStockBatch as createStockBatchApi,
    updateStockBatch as updateStockBatchApi,
    deleteStockBatch as deleteStockBatchApi
} from '../api/StockBatch';
import type { StockBatch, StockBatchFilters, StockBatchCreatePayload, StockBatchUpdatePayload } from '../interfaces/StockBatch.interface';
import { toast } from 'react-hot-toast';
import type { SortingState } from '@tanstack/react-table';

export const useStockBatches = () => {
    const [batches, setBatches] = useState<StockBatch[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchBatches = useCallback(async (
        filters: StockBatchFilters,
        sorting: SortingState = []
    ) => {
        setLoading(true);
        setError(null);
        try {
            // Build sort array from TanStack Table sorting state
            const sortParam = sorting.length > 0
                ? sorting.map(s => ({ field: s.id === 'product' ? 'product_name' : s.id, order: s.desc ? 'desc' as const : 'asc' as const }))
                : undefined;

            const [listResponse, countResponse] = await Promise.all([
                fetchStockBatches({ ...filters, sort: sortParam }),
                countStockBatches({
                    batchCode: filters.batchCode,
                    productIds: filters.productIds,
                    fromStartDate: filters.fromStartDate,
                    toStartDate: filters.toStartDate,
                    fromEndDate: filters.fromEndDate,
                    toEndDate: filters.toEndDate,
                    onlyActive: filters.onlyActive
                })
            ]);

            if (listResponse.success) {
                setBatches(listResponse?.data?.batches || []);
            } else {
                throw new Error(listResponse.message || 'Failed to fetch batches');
            }

            if (countResponse.success) {
                setTotalCount(countResponse?.data?.count || 0);
            }

        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to fetch stock batches';
            setError(msg);
            toast.error(msg);
            setBatches([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const createStockBatch = async (payload: StockBatchCreatePayload) => {
        setSaving(true);
        try {
            const response = await createStockBatchApi(payload);
            if (response.success) {
                toast.success(response.message || 'Stock batch created successfully');
                return true;
            } else {
                throw new Error(response.message || 'Failed to create stock batch');
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to create stock batch';
            toast.error(msg);
            return false;
        } finally {
            setSaving(false);
        }
    };

    const updateStockBatch = async (id: number, payload: StockBatchUpdatePayload) => {
        setSaving(true);
        try {
            const response = await updateStockBatchApi(id, payload);
            if (response.success) {
                toast.success(response.message || 'Stock batch updated successfully');
                return true;
            } else {
                throw new Error(response.message || 'Failed to update stock batch');
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to update stock batch';
            toast.error(msg);
            return false;
        } finally {
            setSaving(false);
        }
    };

    const deleteStockBatch = async (id: number) => {
        setSaving(true);
        try {
            const response = await deleteStockBatchApi(id);
            if (response.success) {
                toast.success(response.message || 'Stock batch deleted successfully');
                return true;
            } else {
                throw new Error(response.message || 'Failed to delete stock batch');
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to delete stock batch';
            toast.error(msg);
            return false;
        } finally {
            setSaving(false);
        }
    };

    return {
        batches,
        totalCount,
        loading,
        saving,
        error,
        fetchBatches,
        createStockBatch,
        updateStockBatch,
        deleteStockBatch
    };
};
