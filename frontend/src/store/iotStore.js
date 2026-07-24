import { create } from 'zustand'

export const useIoTStore = create((set, get) => ({
  bins:    [],
  alerts:  [],
  routes:  [],
  connected: false,
  lastUpdate: null,

  setBins:    (bins)    => set({ bins, lastUpdate: new Date() }),
  setAlerts:  (alerts)  => set({ alerts }),
  setRoutes:  (routes)  => set({ routes }),
  setConnected: (v)     => set({ connected: v }),

  updateBin: (id, updates) =>
    set((state) => ({
      bins: state.bins.map((b) => b.id === id ? { ...b, ...updates } : b),
    })),

  addAlert: (alert) =>
    set((state) => ({ alerts: [alert, ...state.alerts].slice(0, 50) })),

  getBinById: (id) => get().bins.find((b) => b.id === id),

  getCriticalBins: () => get().bins.filter((b) => b.fill_level >= 85),

  getAverageFill: () => {
    const { bins } = get()
    if (!bins.length) return 0
    return Math.round(bins.reduce((sum, b) => sum + b.fill_level, 0) / bins.length)
  },
}))
