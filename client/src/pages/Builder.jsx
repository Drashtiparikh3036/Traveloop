import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCities, createTrip, getTrips, getTrip, addStop, removeStop } from '../tripService';
import Layout from '../components/Layout';
import CityDropdown from '../components/CityDropdown';
import StopList from '../components/StopList';
import { ToastContainer, createToast } from '../components/Toast';

export default function Builder() {
  const navigate = useNavigate();

  const [cities, setCities] = useState([]);
  const [trips, setTrips] = useState([]);
  const [activeTripId, setActiveTripId] = useState(null);
  const [activeTrip, setActiveTrip] = useState(null);
  const [tripName, setTripName] = useState('');
  const [selectedCityId, setSelectedCityId] = useState(null);
  const [nights, setNights] = useState(3);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message) => {
    setToasts(prev => [...prev, createToast(type, message)]);
  }, []);
  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    getCities()
      .then(setCities)
      .catch(() => addToast('error', 'Service unavailable. Please check backend connection.'));
  }, [addToast]);

  useEffect(() => {
    getTrips().then(setTrips).catch(() => {});
  }, []);

  const refreshTrip = useCallback(async () => {
    if (!activeTripId) return;
    try {
      const trip = await getTrip(activeTripId);
      setActiveTrip(trip);
    } catch {
      addToast('error', 'Failed to synchronize trip data');
    }
  }, [activeTripId, addToast]);

  useEffect(() => { refreshTrip(); }, [refreshTrip]);

  const handleCreateTrip = async () => {
    if (!tripName.trim()) { addToast('warning', 'Trip name is required'); return; }
    setLoading(true);
    try {
      const trip = await createTrip(tripName.trim());
      setActiveTripId(trip.id);
      setActiveTrip(trip);
      setTripName('');
      addToast('success', `Trip "${trip.name}" initialized`);
      setTrips(await getTrips());
    } catch { addToast('error', 'Persistence error: Failed to create trip'); }
    setLoading(false);
  };

  const handleAddStop = async () => {
    if (!activeTripId) { addToast('warning', 'Session expired or trip not selected'); return; }
    if (!selectedCityId) { addToast('warning', 'Destination selection required'); return; }
    setLoading(true);
    try {
      await addStop(activeTripId, selectedCityId, nights);
      await refreshTrip();
      setSelectedCityId(null);
      setNights(3);
      addToast('success', 'Itinerary updated');
    } catch (err) {
      addToast('error', err.response?.data?.detail || 'Update failed');
    }
    setLoading(false);
  };

  const handleRemoveStop = async (stopId) => {
    try {
      await removeStop(activeTripId, stopId);
      await refreshTrip();
      addToast('info', 'Stop removed from itinerary');
    } catch { addToast('error', 'Deletion failed'); }
  };

  const handleReorder = (fromIdx, toIdx) => {
    if (!activeTrip) return;
    const ordered = [...activeTrip.stops].sort((a, b) => a.order - b.order);
    const [moved] = ordered.splice(fromIdx, 1);
    ordered.splice(toIdx, 0, moved);
    setActiveTrip(prev => ({ ...prev, stops: ordered.map((s, i) => ({ ...s, order: i })) }));
  };

  const runningTotal = activeTrip
    ? activeTrip.stops.reduce((sum, s) => sum + (s.city.daily_hotel + s.city.daily_meals + s.city.daily_activities) * s.nights, 0)
    : 0;

  const orderedStops = activeTrip ? [...activeTrip.stops].sort((a, b) => a.order - b.order) : [];
  const totalNights = orderedStops.reduce((s, st) => s + st.nights, 0);

  return (
    <Layout activePage="Builder">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* ═══ Content Area ═══ */}
      {!activeTripId ? (
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="w-full max-w-md bg-white rounded-[32px] p-10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] animate-fade-in-up">
            <h3 className="text-[32px] font-['Playfair_Display'] text-on-surface mb-2 text-center">Start a New Journey</h3>
            <p className="text-[15px] text-on-surface-variant text-center mb-8">Create a trip to start building your itinerary.</p>
            <div className="space-y-4">
              <input
                type="text"
                className="w-full bg-[#faf6f1] border border-[#e6dac3] rounded-[14px] px-5 py-4 text-[15px] text-on-surface placeholder:text-on-surface-variant/70 focus:ring-2 focus:ring-[#775a19]/30 transition-shadow outline-none h-[60px]"
                placeholder="e.g. European Summit Q3"
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateTrip()}
                id="trip-name-input"
              />
              <button
                className="w-full bg-[#775a19] text-white h-[60px] rounded-[14px] text-[15px] font-medium hover:bg-[#684e15] transition-all duration-300 shadow-[0_4px_15px_rgba(119,90,25,0.2)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:hover:bg-[#775a19]"
                onClick={handleCreateTrip}
                disabled={loading || !tripName.trim()}
                id="create-trip-btn"
              >
                Create Trip
              </button>
            </div>

            {/* Existing trips */}
            {trips.length > 0 && (
              <div className="mt-8 pt-8 border-t border-outline-variant/30">
                <span className="text-[11px] font-bold tracking-[0.15em] text-on-surface-variant mb-4 uppercase block text-center">Or Select Existing</span>
                <div className="space-y-3">
                  {trips.map(t => (
                    <button
                      key={t.id}
                      onClick={() => setActiveTripId(t.id)}
                      className="w-full text-left px-5 py-4 rounded-[16px] text-on-surface hover:bg-[#faf6f1] border border-[#f4ebdf] hover:border-[#e6dac3] transition-all flex justify-between items-center group"
                    >
                      <span className="font-['Playfair_Display'] text-[18px] font-medium">{t.name}</span>
                      {t.stop_count > 0 && (
                        <span className="text-[12px] font-medium text-[#775a19] bg-[#fbf4eb] px-3 py-1 rounded-full group-hover:bg-white transition-colors">
                          {t.stop_count} stops
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[40px] shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-[#f4ebdf] flex flex-col md:flex-row w-full overflow-hidden animate-fade-in-up min-h-[70vh]">

          {/* ─── Left Panel: Trip Config (Sidebar Tab) ─── */}
          <div className="w-full md:w-[380px] bg-[#faf6f1] border-r border-[#f4ebdf] flex-shrink-0 flex flex-col p-8 md:p-10 z-10 relative">
            <div className="flex-1 flex flex-col">
              <h3 className="text-[28px] font-['Playfair_Display'] text-on-surface mb-8">Add Destination</h3>
              <div className="space-y-5">
                <div>
                  <label className="block text-[11px] font-bold tracking-[0.15em] text-on-surface mb-3 uppercase">City</label>
                  <CityDropdown cities={cities} selectedCityId={selectedCityId} onChange={setSelectedCityId} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold tracking-[0.15em] text-on-surface mb-3 uppercase">Nights</label>
                  <div className="flex items-center bg-[#faf6f1] rounded-[14px] p-2 h-[60px]">
                    <button
                      type="button"
                      onClick={() => setNights(n => Math.max(1, n - 1))}
                      className="w-12 h-12 flex items-center justify-center text-on-surface hover:bg-black/5 rounded-xl transition-all active:scale-90"
                    >
                      <span className="material-symbols-outlined text-[20px]">remove</span>
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={nights}
                      onChange={(e) => setNights(Math.max(1, parseInt(e.target.value) || 1))}
                      id="nights-input"
                      className="flex-1 bg-transparent border-0 text-center text-[18px] text-on-surface focus:ring-0 p-0 outline-none w-16"
                      style={{ WebkitAppearance: 'none', MozAppearance: 'textfield' }}
                    />
                    <button
                      type="button"
                      onClick={() => setNights(n => Math.min(30, n + 1))}
                      className="w-12 h-12 flex items-center justify-center text-on-surface hover:bg-black/5 rounded-xl transition-all active:scale-90"
                    >
                      <span className="material-symbols-outlined text-[20px]">add</span>
                    </button>
                  </div>
                </div>
                <button
                  className="w-full mt-4 bg-[#775a19] text-white h-[60px] rounded-[14px] text-[15px] font-medium hover:bg-[#684e15] transition-all duration-300 shadow-[0_4px_15px_rgba(119,90,25,0.2)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:hover:bg-[#775a19]"
                  style={{ boxShadow: '0 4px 15px rgba(119,90,25,0.2)' }}
                  onClick={handleAddStop}
                  disabled={loading || !selectedCityId}
                  id="add-stop-btn"
                >
                  Add to Itinerary
                </button>
              </div>
            </div>

          {/* Financial summary card */}
          {activeTripId && (
            <div className="mt-auto pt-8 mt-8 border-t border-[#e6dac3]">
              <div className="flex items-center justify-between mb-6">
                <span className="text-[13px] font-bold tracking-widest uppercase text-on-surface-variant">Est. Total Cost</span>
                <span className="text-[28px] font-['Playfair_Display'] font-bold text-[#775a19]">${runningTotal.toLocaleString()}</span>
              </div>
              <button
                className="w-full bg-white text-on-surface py-4 h-[60px] rounded-[14px] text-[15px] font-medium border border-[#f4ebdf] hover:border-[#e6dac3] hover:shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                onClick={() => navigate(`/budget/${activeTripId}`)}
                disabled={orderedStops.length === 0}
                id="calculate-budget-btn"
              >
                <span className="material-symbols-outlined text-[#775a19]">monitoring</span>
                Generate Financial Dashboard
              </button>
            </div>
          )}
          </div>

          {/* ─── Right Panel: Itinerary ─── */}
          <div className="flex-1 flex flex-col p-8 md:p-12 bg-white">
          <header className="flex items-end justify-between pb-6 border-b border-outline-variant/20 mb-2">
            <div>
              <h1 className="text-[40px] font-['Playfair_Display'] font-bold text-on-surface mb-3 leading-none tracking-tight">
                {activeTrip?.name || 'Your Trip'}
              </h1>
              <p className="text-[16px] text-on-surface-variant">
                {orderedStops.length > 0
                  ? `Q3 Executive Tour \u2022 ${totalNights} Day${totalNights !== 1 ? 's' : ''}`
                  : activeTrip ? 'Add destinations to build your itinerary' : 'Create a trip to start building your itinerary'
                }
              </p>
            </div>
            {/* Features removed as requested */}
          </header>

          <StopList
            stops={orderedStops}
            onRemove={handleRemoveStop}
            onReorder={handleReorder}
            onAddClick={() => document.getElementById('city-dropdown-trigger')?.focus()}
            viewMode="list"
          />
        </div>
        </div>
      )}
    </Layout>
  );
}
