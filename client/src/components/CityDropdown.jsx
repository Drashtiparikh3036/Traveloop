// Searchable city selector with cost preview

import { useState, useRef, useEffect } from 'react';

export default function CityDropdown({ cities, selectedCityId, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name'); // 'name', 'cost_low', 'cost_high'
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedCity = cities.find(c => c.id === selectedCityId);

  const filtered = cities.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.country.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    const costA = a.daily_hotel + a.daily_meals + a.daily_activities;
    const costB = b.daily_hotel + b.daily_meals + b.daily_activities;
    return sortBy === 'cost_low' ? costA - costB : costB - costA;
  });

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative z-[100]">
      <div className="relative group">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors text-[20px]">
          search
        </span>
        <input
          type="text"
          ref={inputRef}
          id="city-dropdown-trigger"
          className="w-full bg-[#faf6f1] border border-[#e6dac3] rounded-[14px] pr-4 py-4 text-[15px] text-on-surface placeholder:text-on-surface-variant/70 focus:ring-2 focus:ring-[#775a19]/30 transition-shadow outline-none h-[60px]"
          style={{ paddingLeft: '3rem' }}
          placeholder={selectedCity && !isOpen ? '' : 'Search cities...'}
          value={isOpen ? search : ''}
          onClick={() => setIsOpen(true)}
          onChange={(e) => { setSearch(e.target.value); if (!isOpen) setIsOpen(true); }}
        />
        {selectedCity && !isOpen && (
          <div className="absolute inset-0 flex items-center pr-4 pointer-events-none" style={{ paddingLeft: '3rem' }}>
            <span className="text-[16px] text-on-surface font-semibold font-['Playfair_Display']">{selectedCity.name}</span>
            <span className="text-[14px] text-on-surface-variant ml-2">{selectedCity.country}</span>
          </div>
        )}
      </div>

      {isOpen && (
        <div
          className="absolute top-full mt-3 left-0 right-0 z-50 bg-white rounded-[24px] overflow-hidden animate-fade-in-up shadow-[0_12px_40px_rgba(0,0,0,0.08)] border border-[#f4ebdf]"
          style={{ maxHeight: '380px' }}
        >
          <div className="bg-[#faf6f1] px-6 py-3 border-b border-[#f4ebdf] flex items-center justify-between text-[12px] uppercase tracking-wider font-semibold text-on-surface-variant">
            <span>Sort by:</span>
            <div className="flex gap-4">
              <button type="button" onClick={() => setSortBy('name')} className={sortBy === 'name' ? 'text-[#775a19]' : 'hover:text-on-surface'}>Name</button>
              <button type="button" onClick={() => setSortBy('cost_low')} className={sortBy === 'cost_low' ? 'text-[#775a19]' : 'hover:text-on-surface'}>$ Low</button>
              <button type="button" onClick={() => setSortBy('cost_high')} className={sortBy === 'cost_high' ? 'text-[#775a19]' : 'hover:text-on-surface'}>$ High</button>
            </div>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: '320px' }}>
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-[15px] text-on-surface-variant">
                No cities found
              </div>
            ) : (
              filtered.map(city => {
                const daily = city.daily_hotel + city.daily_meals + city.daily_activities;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onChange(city.id);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full px-6 py-4 text-left flex items-center justify-between transition-all duration-200 ${
                      selectedCityId === city.id
                        ? 'bg-[#fbf4eb] border-l-4 border-[#775a19]'
                        : 'hover:bg-[#fbf4eb]/50 border-l-4 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-[10px] bg-[#faf6f1] border border-[#f4ebdf] flex items-center justify-center text-[11px] uppercase tracking-widest text-[#775a19] font-bold">
                        {city.name.slice(0, 2)}
                      </div>
                      <div>
                        <span className="text-[16px] text-on-surface font-semibold font-['Playfair_Display'] block leading-tight">{city.name}</span>
                        <span className="text-[13px] text-on-surface-variant">{city.country}</span>
                      </div>
                    </div>
                    <span className="text-[14px] font-medium text-[#775a19] bg-[#fbf4eb] px-3 py-1 rounded-full">${daily}/d</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
