import React from 'react';
import { X, MapPin, Calendar, FileText, Edit2, Trash2 } from 'lucide-react';
import useStore from '../../store/useStore';

const MarkerCard = () => {
  const { selectedMarker, setSelectedMarker, openForm, deleteMarker } = useStore();

  if (!selectedMarker) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-[#121220] border border-[#2a2a3e] rounded-xl p-4 w-80 shadow-xl z-40">
      <button
        onClick={() => setSelectedMarker(null)}
        className="absolute top-3 right-3 text-[#9ca3af] hover:text-white transition-colors"
      >
        <X size={18} />
      </button>

      <div className="flex items-center gap-2 mb-3">
        <span
          className={`w-3 h-3 rounded-full ${
            selectedMarker.type === 'project' ? 'bg-[#3b82f6]' : 'bg-[#ef4444]'
          }`}
        />
        <span className="text-[#9ca3af] text-sm">
          {selectedMarker.type === 'project' ? '项目' : '事件'}
        </span>
      </div>

      <h3 className="text-lg font-bold text-white mb-2">{selectedMarker.name}</h3>

      <div className="space-y-2 text-sm text-[#9ca3af] mb-4">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-[#6366f1]" />
          <span>{selectedMarker.lat.toFixed(4)}, {selectedMarker.lng.toFixed(4)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-[#6366f1]" />
          <span>{selectedMarker.date}</span>
        </div>
        <div className="flex items-start gap-2">
          <FileText size={14} className="text-[#6366f1] mt-0.5" />
          <span>{selectedMarker.description || '暂无描述'}</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => { openForm(selectedMarker); }}
          className="flex-1 flex items-center justify-center gap-1 py-2 bg-[#2a2a3e] hover:bg-[#3a3a4e] text-white rounded-lg transition-colors text-sm"
        >
          <Edit2 size={14} />
          编辑
        </button>
        <button
          onClick={() => { deleteMarker(selectedMarker.id); }}
          className="flex-1 flex items-center justify-center gap-1 py-2 bg-[#ef4444]/20 hover:bg-[#ef4444]/30 text-[#ef4444] rounded-lg transition-colors text-sm"
        >
          <Trash2 size={14} />
          删除
        </button>
      </div>
    </div>
  );
};

export default MarkerCard;