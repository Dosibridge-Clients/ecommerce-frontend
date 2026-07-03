import { create } from 'zustand';

export type FormMode = 'add' | 'edit';

interface ProductState {
  // Table Filters
  searchQuery: string;
  categoryFilter: string;
  brandFilter: string;
  statusFilter: string;
  minPrice: string;
  maxPrice: string;
  stockFilter: string;
  sortBy: string;
  
  // Pagination
  page: number;
  pageSize: number;

  // Selected Rows (Bulk Actions)
  selectedRowIds: Set<number>;

  // Modal States
  isFormOpen: boolean;
  formMode: FormMode;
  isDeleteOpen: boolean;
  isViewOpen: boolean;
  activeProduct: any | null; // The product currently being edited/viewed/deleted

  // Actions
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string) => void;
  setBrandFilter: (brand: string) => void;
  setStatusFilter: (status: string) => void;
  setMinPrice: (price: string) => void;
  setMaxPrice: (price: string) => void;
  setStockFilter: (stock: string) => void;
  setSortBy: (sort: string) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  
  toggleRowSelection: (id: number) => void;
  clearSelection: () => void;
  selectAll: (ids: number[]) => void;

  openForm: (mode: FormMode, product?: any) => void;
  closeForm: () => void;
  
  openDelete: (product: any) => void;
  closeDelete: () => void;
  
  openView: (product: any) => void;
  closeView: () => void;
}

export const useProductStore = create<ProductState>((set) => ({
  searchQuery: '',
  categoryFilter: 'all',
  brandFilter: 'all',
  statusFilter: 'all',
  minPrice: '',
  maxPrice: '',
  stockFilter: 'all',
  sortBy: 'newest',
  
  page: 1,
  pageSize: 10,

  selectedRowIds: new Set(),

  isFormOpen: false,
  formMode: 'add',
  isDeleteOpen: false,
  isViewOpen: false,
  activeProduct: null,

  setSearchQuery: (query) => set({ searchQuery: query, page: 1 }),
  setCategoryFilter: (category) => set({ categoryFilter: category, page: 1 }),
  setBrandFilter: (brand) => set({ brandFilter: brand, page: 1 }),
  setStatusFilter: (status) => set({ statusFilter: status, page: 1 }),
  setMinPrice: (minPrice) => set({ minPrice, page: 1 }),
  setMaxPrice: (maxPrice) => set({ maxPrice, page: 1 }),
  setStockFilter: (stockFilter) => set({ stockFilter, page: 1 }),
  setSortBy: (sortBy) => set({ sortBy, page: 1 }),
  setPage: (page) => set({ page }),
  setPageSize: (size) => set({ pageSize: size, page: 1 }),

  toggleRowSelection: (id) => set((state) => {
    const newSet = new Set(state.selectedRowIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    return { selectedRowIds: newSet };
  }),
  clearSelection: () => set({ selectedRowIds: new Set() }),
  selectAll: (ids) => set({ selectedRowIds: new Set(ids) }),

  openForm: (mode, product = null) => set({ isFormOpen: true, formMode: mode, activeProduct: product }),
  closeForm: () => set({ isFormOpen: false, activeProduct: null }),

  openDelete: (product) => set({ isDeleteOpen: true, activeProduct: product }),
  closeDelete: () => set({ isDeleteOpen: false, activeProduct: null }),

  openView: (product) => set({ isViewOpen: true, activeProduct: product }),
  closeView: () => set({ isViewOpen: false, activeProduct: null }),
}));
