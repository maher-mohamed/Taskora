import { create } from 'zustand';

interface UIState {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;
  filters: {
    priority: string[];
    status: string[];
  };
  setFilters: (filters: { priority: string[]; status: string[] }) => void;
  resetFilters: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  isNotificationOpen: false,
  setIsNotificationOpen: (open) => set({ isNotificationOpen: open }),
  filters: {
    priority: [],
    status: [],
  },
  setFilters: (newFilters) => set({ filters: newFilters }),
  resetFilters: () => set({ filters: { priority: [], status: [] } }),
}));
