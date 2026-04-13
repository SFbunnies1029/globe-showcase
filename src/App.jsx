import React, { useState, useEffect, useMemo } from 'react';
import { Globe, Plus, Filter, Loader2 } from 'lucide-react';
import useStore from './store/useStore';
import GlobeView from './components/Globe/GlobeView';
import Timeline from './components/Timeline/Timeline';
import MarkerForm from './components/MarkerForm/MarkerForm';
import MarkerList from './components/MarkerList/MarkerList';
import MarkerCard from './components/MarkerCard/MarkerCard';

function App() {
  const { 
    markers, 
    filter, 
    setFilter, 
    setSelectedMarker, 
    openForm 
  } = useStore();
  
  const [selectedYear, setSelectedYear] = useState('all');
  const [isClient, setIsClient] = useState(false);
  const [globeLoading, setGlobeLoading] = useState(true);

  useEffect(() => {
    setIsClient(true);
    const timer = setTimeout(() => setGlobeLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const filteredMarkers = useMemo(() => {
    return markers.filter((m) => {
      const year = m.date?.split('-')[0];
      const typeMatch = filter.type === 'all' || m.type === filter.type;
      const yearMatch = selectedYear === 'all' || year === selectedYear;
      return typeMatch && yearMatch;
    });
  }, [markers, filter.type, selectedYear]);

  const handleMarkerClick = (marker) => {
    setSelectedMarker(marker);
  };

  const handleYearChange = (year) => {
    setSelectedYear(year);
  };

  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0a0f' }}>
        <Loader2 className="text-[#6366f1] animate-spin" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0a0a0f' }}>
      <header className="flex items-center justify-between px-6 py-4" style={{ backgroundColor: '#121220', borderBottom: '1px solid #2a2a3e' }}>
        <div className="flex items-center gap-3">
          <Globe className="text-[#6366f1]" size={28} />
          <h1 className="text-xl font-bold text-white">全球足迹</h1>
        </div>
        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 px-4 py-2 text-white rounded-lg transition-colors"
          style={{ backgroundColor: '#6366f1' }}
        >
          <Plus size={18} />
          添加地点
        </button>
      </header>

      <main className="flex-1 flex flex-col relative">
        {globeLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10" style={{ backgroundColor: '#0a0a0f' }}>
            <div className="text-center">
              <Loader2 className="text-[#6366f1] animate-spin mx-auto mb-4" size={48} />
              <p className="text-[#9ca3af]">加载地球仪中...</p>
            </div>
          </div>
        )}
        <div className="relative flex-1 min-h-[500px]">
          <GlobeView 
            markers={filteredMarkers} 
            onMarkerClick={handleMarkerClick}
          />
        </div>
      </main>

      <div style={{ backgroundColor: '#0a0a0f', borderTop: '1px solid #2a2a3e' }} className="p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <Timeline 
              markers={markers} 
              selectedYear={selectedYear}
              onYearChange={handleYearChange}
            />
            
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#9ca3af]" />
              <select
                value={filter.type}
                onChange={(e) => setFilter({ type: e.target.value })}
                className="rounded-lg px-3 py-1.5 text-white text-sm"
                style={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a3e' }}
              >
                <option value="all">全部</option>
                <option value="project">项目</option>
                <option value="event">事件</option>
              </select>
            </div>
          </div>
          
          <MarkerList 
            markers={filteredMarkers}
            onSelect={handleMarkerClick}
            onEdit={(m) => openForm(m)}
            onDelete={(id) => useStore.getState().deleteMarker(id)}
            selectedId={useStore.getState().selectedMarker?.id}
          />
        </div>
      </div>

      <MarkerForm />
      <MarkerCard />
    </div>
  );
}

export default App;