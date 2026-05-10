import { useState, useRef } from 'react';

const CITY_GRADIENTS = {
  'London':    'from-[#1e3a5f] to-[#4a7c99]',
  'Paris':     'from-[#6b4c8a] to-[#c084cf]',
  'Tokyo':     'from-[#8b2252] to-[#d4587a]',
  'New York':  'from-[#2c3e50] to-[#4ca1af]',
  'Dubai':     'from-[#b8860b] to-[#ffd700]',
  'Singapore': 'from-[#1a5276] to-[#2ecc71]',
  'Sydney':    'from-[#154360] to-[#5dade2]',
  'Mumbai':    'from-[#873600] to-[#dc7633]',
  'Berlin':    'from-[#2c3e50] to-[#95a5a6]',
  'Rome':      'from-[#7d3c23] to-[#c0785c]',
  'Bangkok':   'from-[#7d6608] to-[#f4d03f]',
  'São Paulo': 'from-[#1e8449] to-[#58d68d]',
  'Toronto':   'from-[#1a5276] to-[#a3d9ff]',
  'Cairo':     'from-[#7e5109] to-[#f0b27a]',
  'Cape Town': 'from-[#1b4f72] to-[#76d7c4]',
};

export default function StopList({ stops, onRemove, onReorder, onAddClick, viewMode = 'list' }) {
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);
  const dragNode = useRef(null);

  const handleDragStart = (e, idx) => {
    setDragIdx(idx);
    dragNode.current = e.target;
    e.target.style.opacity = '0.5';
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDragIdx(null);
    setOverIdx(null);
    dragNode.current = null;
  };

  const handleDragOver = (e, idx) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (idx !== overIdx) setOverIdx(idx);
  };

  const handleDrop = (e, idx) => {
    e.preventDefault();
    if (dragIdx !== null && idx !== null && dragIdx !== idx) {
      onReorder(dragIdx, idx);
    }
    setDragIdx(null);
    setOverIdx(null);
  };

  if (stops.length === 0) {
    return (
      <button
        type="button"
        onClick={onAddClick}
        className="w-full py-10 border-2 border-dashed border-outline-variant/50 rounded-3xl flex flex-col items-center justify-center text-outline hover:border-primary hover:text-primary hover:bg-primary-container/5 transition-all group active:scale-95"
      >
        <span className="material-symbols-outlined text-3xl mb-2 group-hover:scale-110 transition-transform">
          add_circle_outline
        </span>
        <span className="text-body-md font-medium">Click to add destination</span>
      </button>
    );
  }

  return (
    <div className="relative space-y-4">
      {stops.length > 1 && (
        <div className="absolute left-[88px] top-8 bottom-8 w-px bg-[#e6dac3] z-0 hidden sm:block"></div>
      )}
      {stops.map((stop, idx) => {
        const dailyTotal = stop.city.daily_hotel + stop.city.daily_meals + stop.city.daily_activities;
        const isOver = overIdx === idx && dragIdx !== idx;
        const gradient = CITY_GRADIENTS[stop.city.name] || 'from-[#775a19] to-[#c5a059]';

        const startDay = stops.slice(0, idx).reduce((s, st) => s + st.nights, 1);
        const endDay = startDay + stop.nights - 1;

        return (
          <div key={`wrapper-${stop.id}`} className="relative">
            {viewMode === 'day-wise' && (
              <div className="flex items-center gap-4 mb-3 mt-2">
                <div className="text-[12px] font-bold tracking-widest uppercase text-on-surface-variant">
                  Day {startDay} {stop.nights > 1 ? `- ${endDay}` : ''}
                </div>
                <div className="h-px bg-outline-variant/30 flex-1"></div>
              </div>
            )}
            <div
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              id={`stop-item-${stop.id}`}
              className={`bg-white rounded-[24px] p-5 border border-[#f4ebdf] flex items-center gap-5 cursor-grab z-10 relative
                hover:border-[#e6dac3] hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-300
                ${isOver ? 'ring-2 ring-[#775a19]/30 bg-[#faf6f1] scale-[1.02]' : ''}
              `}
              style={{
                animation: `fadeInUp 0.35s ease forwards`,
                animationDelay: `${idx * 0.06}s`,
              }}
            >
              <div className="text-outline hover:text-primary transition-colors flex-shrink-0 cursor-grab active:cursor-grabbing ml-2">
                <span className="material-symbols-outlined text-[24px]">drag_indicator</span>
              </div>

              <div className="w-[60px] h-[60px] rounded-[16px] overflow-hidden flex-shrink-0 relative">
                <img 
                  src={`/cities/${stop.city.name}.png`} 
                  alt={stop.city.name}
                  className="w-full h-full object-cover absolute inset-0 z-10"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center shadow-inner absolute inset-0`}>
                  <span className="text-white text-[18px] font-bold opacity-90 tracking-wider">
                    {stop.city.name.slice(0, 2).toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-between min-w-0 ml-2">
                <div>
                  <h4 className="text-[22px] font-['Playfair_Display'] text-on-surface leading-tight mb-1">
                    {stop.city.name}, {stop.city.country === 'United Kingdom' ? 'UK' : (stop.city.country === 'France' ? 'FR' : stop.city.country.slice(0, 2).toUpperCase())}
                  </h4>
                  <p className="text-[13px] text-on-surface-variant">
                    {stop.nights} Night{stop.nights > 1 ? 's' : ''} &middot; Oct {12 + idx * 3} - Oct {12 + idx * 3 + stop.nights}
                  </p>
                </div>

                <div className="flex items-center gap-8">
                  <div className="text-center hidden sm:flex flex-col items-center">
                    <span className="block text-[10px] font-bold tracking-[0.1em] text-on-surface-variant mb-1.5 uppercase">Efficiency</span>
                    <span className="inline-flex items-center justify-center px-4 py-1 bg-[#e8f5e9] text-[#2e7d32] rounded-full text-[13px] font-medium">
                      {98 - (idx * 6)}%
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onRemove(stop.id); }}
                    id={`remove-stop-${stop.id}`}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-error-container/50 hover:text-error transition-all hover:scale-110 active:scale-95 flex-shrink-0 mr-2"
                  >
                    <span className="material-symbols-outlined text-[22px]">delete_outline</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={onAddClick}
        className="w-full py-8 border-2 border-dashed border-[#e6dac3] rounded-[24px] flex flex-col items-center justify-center text-on-surface-variant hover:border-[#775a19] hover:text-[#775a19] hover:bg-[#faf6f1] transition-all group active:scale-95 relative z-10 bg-white"
      >
        <span className="material-symbols-outlined text-[28px] mb-2 group-hover:scale-110 transition-transform">
          add_circle_outline
        </span>
        <span className="text-[15px] font-medium font-['Playfair_Display']">Click to add destination</span>
      </button>
    </div>
  );
}

