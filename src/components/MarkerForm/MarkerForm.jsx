import React, { useState, useEffect, useRef } from 'react';
import { X, MapPin, Calendar, Type, FileText, Search } from 'lucide-react';
import useStore from '../../store/useStore';
import { searchCities } from '../../data/chinaCities';

const MarkerForm = () => {
  const { isFormOpen, editingMarker, closeForm, addMarker, updateMarker } = useStore();
  
  const [formData, setFormData] = useState({
    name: '',
    lat: '',
    lng: '',
    type: 'project',
    description: '',
    date: ''
  });

  const [citySearch, setCitySearch] = useState('');
  const [cityResults, setCityResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    if (editingMarker) {
      setFormData({
        name: editingMarker.name || '',
        lat: editingMarker.lat?.toString() || '',
        lng: editingMarker.lng?.toString() || '',
        type: editingMarker.type || 'project',
        description: editingMarker.description || '',
        date: editingMarker.date || ''
      });
      setCitySearch(editingMarker.name || '');
    } else {
      setFormData({
        name: '',
        lat: '',
        lng: '',
        type: 'project',
        description: '',
        date: ''
      });
      setCitySearch('');
    }
    setCityResults([]);
    setShowDropdown(false);
  }, [editingMarker, isFormOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCitySearch = (value) => {
    setCitySearch(value);
    if (value.length > 0) {
      const results = searchCities(value);
      setCityResults(results);
      setShowDropdown(true);
    } else {
      setCityResults([]);
      setShowDropdown(false);
    }
  };

  const selectCity = (city) => {
    setFormData({
      ...formData,
      name: city.name,
      lat: city.lat.toString(),
      lng: city.lng.toString()
    });
    setCitySearch(city.name);
    setShowDropdown(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const markerData = {
      name: formData.name,
      lat: parseFloat(formData.lat),
      lng: parseFloat(formData.lng),
      type: formData.type,
      description: formData.description,
      date: formData.date
    };

    if (editingMarker) {
      updateMarker(editingMarker.id, markerData);
    } else {
      addMarker(markerData);
    }
    closeForm();
  };

  if (!isFormOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#121220] rounded-xl w-full max-w-md p-6 relative border border-[#2a2a3e]">
        <button
          onClick={closeForm}
          className="absolute top-4 right-4 text-[#9ca3af] hover:text-white transition-colors"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-xl font-bold text-white mb-6">
          {editingMarker ? '编辑地点' : '添加新地点'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[#9ca3af] text-sm mb-2 flex items-center gap-2">
              <Search size={16} /> 地点搜索
            </label>
            <div ref={searchRef} className="relative">
              <input
                type="text"
                value={citySearch}
                onChange={(e) => handleCitySearch(e.target.value)}
                onFocus={() => cityResults.length > 0 && setShowDropdown(true)}
                className="w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg px-4 py-2 text-white focus:border-[#6366f1] focus:outline-none"
                placeholder="输入城市名称搜索..."
                autoComplete="off"
              />
              {showDropdown && cityResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg max-h-48 overflow-y-auto">
                  {cityResults.map((city, index) => (
                    <div
                      key={index}
                      onClick={() => selectCity(city)}
                      className="px-4 py-2 hover:bg-[#2a2a3e] cursor-pointer flex justify-between items-center"
                    >
                      <span className="text-white">{city.name}</span>
                      <span className="text-[#9ca3af] text-xs">{city.province}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[#9ca3af] text-sm mb-2 flex items-center gap-2">
              <Type size={16} /> 名称
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg px-4 py-2 text-white focus:border-[#6366f1] focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#9ca3af] text-sm mb-2 flex items-center gap-2">
                <MapPin size={16} /> 纬度
              </label>
              <input
                type="number"
                step="0.0001"
                value={formData.lat}
                onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                className="w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg px-4 py-2 text-white focus:border-[#6366f1] focus:outline-none"
                required
                placeholder="31.2304"
              />
            </div>
            <div>
              <label className="block text-[#9ca3af] text-sm mb-2 flex items-center gap-2">
                <MapPin size={16} /> 经度
              </label>
              <input
                type="number"
                step="0.0001"
                value={formData.lng}
                onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                className="w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg px-4 py-2 text-white focus:border-[#6366f1] focus:outline-none"
                required
                placeholder="121.4737"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#9ca3af] text-sm mb-2">类型</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg px-4 py-2 text-white focus:border-[#6366f1] focus:outline-none"
              >
                <option value="project">项目</option>
                <option value="event">事件</option>
              </select>
            </div>
            <div>
              <label className="block text-[#9ca3af] text-sm mb-2 flex items-center gap-2">
                <Calendar size={16} /> 日期
              </label>
              <input
                type="month"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg px-4 py-2 text-white focus:border-[#6366f1] focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[#9ca3af] text-sm mb-2 flex items-center gap-2">
              <FileText size={16} /> 描述
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#2a2a3e] rounded-lg px-4 py-2 text-white focus:border-[#6366f1] focus:outline-none h-24 resize-none"
              placeholder="描述这个地点..."
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#6366f1] hover:bg-[#5558e3] text-white font-medium py-3 rounded-lg transition-colors"
          >
            {editingMarker ? '保存修改' : '添加地点'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default MarkerForm;