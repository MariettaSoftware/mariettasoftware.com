import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface PlannerState {
  plannedIds: string[]
  selectedPlannedId: string | null
  addToPlanned: (songId: string) => void
  removeFromPlanned: (songId: string) => void
  selectPlanned: (songId: string | null) => void
}

export const usePlannerStore = create<PlannerState>()(
  persist(
    (set, get) => ({
      plannedIds: [],
      selectedPlannedId: null,

      addToPlanned: (songId) => {
        if (get().plannedIds.includes(songId)) return
        set((state) => ({ plannedIds: [...state.plannedIds, songId] }))
      },

      removeFromPlanned: (songId) => {
        set((state) => ({
          plannedIds: state.plannedIds.filter((id) => id !== songId),
          selectedPlannedId: state.selectedPlannedId === songId ? null : state.selectedPlannedId,
        }))
      },

      selectPlanned: (songId) => set({ selectedPlannedId: songId }),
    }),
    { name: 'marietta-beta-planner' },
  ),
)
