import { create } from 'zustand'

export const useComplaintStore = create((set, get) => ({
  complaints:    [],
  hotspots:      [],
  stats:         null,
  filters: {
    status:    'all',
    type:      'all',
    zone:      'all',
    dateRange: '7d',
  },
  pagination: {
    page:  1,
    limit: 20,
    total: 0,
  },

  setComplaints:  (complaints) => set({ complaints }),
  setHotspots:    (hotspots)   => set({ hotspots }),
  setStats:       (stats)      => set({ stats }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
      pagination: { ...state.pagination, page: 1 },
    })),

  setPage: (page) =>
    set((state) => ({ pagination: { ...state.pagination, page } })),

  setPagination: (pagination) =>
    set((state) => ({ pagination: { ...state.pagination, ...pagination } })),

  addComplaint: (complaint) =>
    set((state) => ({ complaints: [complaint, ...state.complaints] })),

  updateComplaint: (id, updates) =>
    set((state) => ({
      complaints: state.complaints.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),

  removeComplaint: (id) =>
    set((state) => ({
      complaints: state.complaints.filter((c) => c.id !== id),
    })),
}))
