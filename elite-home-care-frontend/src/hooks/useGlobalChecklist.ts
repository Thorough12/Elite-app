/* eslint-disable @typescript-eslint/no-explicit-any */
import toast from 'react-hot-toast';
import { useState, useEffect, useCallback } from 'react';
import { ENDPOINTS, getApiUrl } from '../config/api';
import { get, post } from '../utils/apiUtils';

/**
 * Custom hook for managing global checklist data with infinite scroll
 *
 * This hook manages a general checklist (not category-specific) with infinite scroll support.
 *
 * API Endpoints:
 * - GET /agency/global-checklist?page={page}&page_size={page_size} - Fetch checklist items
 *   Response: { paginated_json_data: [], pagination: {...} }
 * - POST /agency/global-checklist - Add new checklist item
 *   Request body: { "checklist": "Demo Checklist" }
 */

export interface ChecklistItem {
  id: string;
  checkpoint: string; // API uses 'checkpoint' instead of 'title'
  agency_id: string;
  completed?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PaginationInfo {
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
}

export interface GlobalChecklistResponse {
  paginated_json_data: ChecklistItem[];
  pagination: PaginationInfo;
}

export function useGlobalChecklist() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const pageSize = 10;

  // Fetch a specific page of items
  const fetchPage = useCallback(
    async (page: number, isInitial = false) => {
      try {
        if (isInitial) {
          setIsLoading(true);
        } else {
          setIsLoadingMore(true);
        }

        const url = getApiUrl(`${ENDPOINTS.AGENCY.GLOBAL_CHECKLIST}?page=${page}&page_size=${pageSize}`);
        const response = await get(url);

        if (response.isSuccess && response.data?.data) {
          const data = response.data.data as GlobalChecklistResponse;
          const newItems = data.paginated_json_data || [];

          if (isInitial) {
            setItems(newItems);
          } else {
            setItems(prev => [...prev, ...newItems]);
          }

          setCurrentPage(page);
          setTotalPages(data.pagination?.total_pages || 1);
          setHasMore(page < (data.pagination?.total_pages || 1));
          setError(null);
        } else {
          setError(response.error || 'Failed to fetch checklist');
          if (isInitial) {
            setItems([]);
          }
        }
      } catch (err) {
        console.error('Error fetching checklist items:', err);
        setError(err);
        if (isInitial) {
          setItems([]);
        }
      } finally {
        if (isInitial) {
          setIsLoading(false);
        } else {
          setIsLoadingMore(false);
        }
      }
    },
    [pageSize]
  );

  // Initial load
  useEffect(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  // Load more items (for infinite scroll)
  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasMore && currentPage < totalPages) {
      fetchPage(currentPage + 1, false);
    }
  }, [isLoadingMore, hasMore, currentPage, totalPages, fetchPage]);

  const addItem = async (title: string) => {
    try {
      const addUrl = getApiUrl(ENDPOINTS.AGENCY.GLOBAL_CHECKLIST);
      const response = await post(addUrl, {
        checklist: title,
      });

      if (response.isSuccess) {
        // Refresh the list
        fetchPage(1, true);
        return response.data;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error adding checklist item:', error);
      toast.error('Failed to add checklist item');
      return null;
    }
  };

  return {
    items,
    isLoading,
    isLoadingMore,
    isError: !!error,
    error,
    hasMore,
    loadMore,
    addItem,
  };
}
