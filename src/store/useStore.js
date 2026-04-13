import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set, get) => ({
      markers: [
        {
          id: '1',
          name: '上海项目',
          lat: 31.2304,
          lng: 121.4737,
          type: 'project',
          description: '参与的Web开发项目',
          date: '2023-06'
        },
        {
          id: '2',
          name: '北京活动',
          lat: 39.9042,
          lng: 116.4074,
          type: 'event',
          description: '技术大会演讲',
          date: '2024-03'
        },
        {
          id: '3',
          name: '深圳实习',
          lat: 22.5431,
          lng: 114.0579,
          type: 'project',
          description: '前端开发实习',
          date: '2022-07'
        },
        {
          id: '4',
          name: '东京会议',
          lat: 35.6762,
          lng: 139.6503,
          type: 'event',
          description: '国际设计会议',
          date: '2024-09'
        },
        {
          id: '5',
          name: '硅谷访问',
          lat: 37.7749,
          lng: -122.4194,
          type: 'project',
          description: '科技公司参访',
          date: '2025-01'
        }
      ],
      selectedMarker: null,
      filter: {
        type: 'all',
        year: 'all'
      },
      isFormOpen: false,
      editingMarker: null,

      addMarker: (marker) => set((state) => ({
        markers: [...state.markers, { ...marker, id: Date.now().toString() }]
      })),

      updateMarker: (id, data) => set((state) => ({
        markers: state.markers.map((m) => m.id === id ? { ...m, ...data } : m)
      })),

      deleteMarker: (id) => set((state) => ({
        markers: state.markers.filter((m) => m.id !== id),
        selectedMarker: state.selectedMarker?.id === id ? null : state.selectedMarker
      })),

      setSelectedMarker: (marker) => set({ selectedMarker: marker }),

      setFilter: (filter) => set({ filter: { ...get().filter, ...filter } }),

      openForm: (marker = null) => set({ isFormOpen: true, editingMarker: marker }),

      closeForm: () => set({ isFormOpen: false, editingMarker: null }),

      getFilteredMarkers: () => {
        const { markers, filter } = get();
        return markers.filter((m) => {
          const year = m.date?.split('-')[0];
          const typeMatch = filter.type === 'all' || m.type === filter.type;
          const yearMatch = filter.year === 'all' || year === filter.year;
          return typeMatch && yearMatch;
        });
      }
    }),
    {
      name: 'globe-storage'
    }
  )
);

export default useStore;