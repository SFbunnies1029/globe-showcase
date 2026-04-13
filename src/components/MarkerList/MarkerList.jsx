import React from 'react';
import { Edit2, Trash2, MapPin, Calendar } from 'lucide-react';
import clsx from 'clsx';

const MarkerList = ({ markers, onSelect, onEdit, onDelete, selectedId }) => {
  if (markers.length === 0) {
    return (
      <div className="text-[#9ca3af] text-center py-8">
        暂无地点数据
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-80 overflow-y-auto">
      {markers.map((marker) => (
        <div
          key={marker.id}
          onClick={() => onSelect(marker)}
          className={clsx(
            'p-3 rounded-lg cursor-pointer transition-all border',
            selectedId === marker.id
              ? 'bg-[#6366f1]/20 border-[#6366f1]'
              : 'bg-[#1a1a2e] border-[#2a2a3e] hover:border-[#6366f1]/50'
          )}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={clsx(
                    'w-2 h-2 rounded-full',
                    marker.type === 'project' ? 'bg-[#3b82f6]' : 'bg-[#ef4444]'
                  )}
                />
                <span className="font-medium text-white truncate">{marker.name}</span>
              </div>
              <p className="text-[#9ca3af] text-sm mt-1 truncate">{marker.description}</p>
              <div className="flex items-center gap-4 mt-2 text-xs text-[#6b7280]">
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  {marker.lat.toFixed(2)}, {marker.lng.toFixed(2)}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {marker.date}
                </span>
              </div>
            </div>
            <div className="flex gap-1 ml-2">
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(marker); }}
                className="p-1.5 rounded bg-[#2a2a3e] text-[#9ca3af] hover:text-[#6366f1] transition-colors"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(marker.id); }}
                className="p-1.5 rounded bg-[#2a2a3e] text-[#9ca3af] hover:text-[#ef4444] transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MarkerList;