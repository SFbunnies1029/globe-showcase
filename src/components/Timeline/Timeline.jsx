import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Timeline = ({ markers, selectedYear, onYearChange }) => {
  const years = useMemo(() => {
    const allYears = markers.map((m) => m.date?.split('-')[0]).filter(Boolean);
    const uniqueYears = [...new Set(allYears)].sort();
    if (uniqueYears.length === 0) return ['2020', '2021', '2022', '2023', '2024', '2025', '2026'];
    const minYear = Math.min(...uniqueYears.map(Number));
    const maxYear = Math.max(...uniqueYears.map(Number));
    const range = [];
    for (let y = minYear; y <= maxYear; y++) range.push(y.toString());
    return range;
  }, [markers]);

  const currentIndex = years.indexOf(selectedYear);
  const handlePrev = () => {
    if (currentIndex > 0) onYearChange(years[currentIndex - 1]);
  };
  const handleNext = () => {
    if (currentIndex < years.length - 1) onYearChange(years[currentIndex + 1]);
  };

  return (
    <div className="flex items-center justify-center gap-4 p-4 bg-[#121220] rounded-lg">
      <button
        onClick={handlePrev}
        className="p-2 rounded-lg bg-[#1a1a2e] text-[#9ca3af] hover:text-[#6366f1] hover:bg-[#2a2a3e] transition-colors"
        disabled={currentIndex <= 0}
      >
        <ChevronLeft size={20} />
      </button>
      <div className="flex items-center gap-2">
        {years.map((year) => (
          <button
            key={year}
            onClick={() => onYearChange(year)}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
              selectedYear === year
                ? 'bg-[#6366f1] text-white'
                : 'bg-[#1a1a2e] text-[#9ca3af] hover:bg-[#2a2a3e]'
            }`}
          >
            {year}
          </button>
        ))}
      </div>
      <button
        onClick={handleNext}
        className="p-2 rounded-lg bg-[#1a1a2e] text-[#9ca3af] hover:text-[#6366f1] hover:bg-[#2a2a3e] transition-colors"
        disabled={currentIndex >= years.length - 1}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

export default Timeline;