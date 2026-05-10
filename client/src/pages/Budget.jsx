// Budget dashboard with KPI cards, charts, and cost table

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBudget, syncToOdoo } from '../api';
import Layout from '../components/Layout';
import CostPieChart from '../components/CostPieChart';
import CostTable from '../components/CostTable';
import { ToastContainer, createToast } from '../components/Toast';

/* ─── KPI Card ─── */
function KpiCard({ label, value, icon, trend, trendText, accentColor = 'primary', delay = 0 }) {
  const iconBg = {
    primary: 'bg-primary-container/20',
    secondary: 'bg-secondary-container/30',
    tertiary: 'bg-tertiary-container/30',
  }[accentColor] || 'bg-primary-container/20';

  const trendColor = trend === 'up' ? 'text-secondary' : trend === 'down' ? 'text-tertiary' : 'text-on-surface-variant';
  const trendIcon = trend === 'up' ? 'trending_up' : trend === 'down' ? 'trending_down' : 'horizontal_rule';

  return (
    <div
      className="bg-white p-8 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col gap-4 relative overflow-hidden group animate-fade-in-up transition-all hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1"
      style={{ animationDelay: `${delay}s`, opacity: 0, animationFillMode: 'forwards' }}
    >
      <div
        className={`absolute top-0 right-0 w-32 h-32 bg-${accentColor}/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110`}
      />
      <div className="flex justify-between items-start relative z-10">
        <span className="text-[11px] font-bold tracking-[0.15em] text-on-surface uppercase">{label}</span>
        <span className={`material-symbols-outlined text-${accentColor} ${iconBg} p-2 rounded-full`}>{icon}</span>
      </div>
      <div className="text-[36px] font-['Playfair_Display'] font-bold text-on-surface relative z-10 mt-2 leading-none">{value}</div>
      {trendText && (
        <div className={`text-[13px] ${trendColor} flex items-center gap-1.5 relative z-10 mt-1`}>
          <span className="material-symbols-outlined text-[16px]">{trendIcon}</span>
          <span>{trendText}</span>
        </div>
      )}
    </div>
  );
}

/* ─── Cost Bar ─── */
function CostBar({ label, value, maxValue, color }) {
  const pct = maxValue > 0 ? (value / maxValue) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between items-end mb-3">
        <span className="text-body-md text-on-surface font-medium">{label}</span>
        <span className="text-data-tabular text-on-surface-variant">${value.toLocaleString()}</span>
      </div>
      <div className="h-3 w-full bg-surface-variant rounded-full overflow-hidden">
        <div className={`h-full bg-${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Budget() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message, duration) => {
    setToasts(prev => [...prev, createToast(type, message, duration)]);
  }, []);
  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fetch budget
  useEffect(() => {
    setLoading(true);
    getBudget(tripId)
      .then(data => {
        setBudget(data);
        if (data.route_efficiency_score < 99.5 && data.suggested_order) {
          addToast(
            'warning',
            `Route is ${data.route_efficiency_score.toFixed(0)}% efficient. Suggested: ${data.suggested_order.join(' \u2192 ')}`,
            12000
          );
        }
      })
      .catch(err => addToast('error', err.response?.data?.detail || 'Failed to load budget'))
      .finally(() => setLoading(false));
  }, [tripId, addToast]);

  // Odoo sync
  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await syncToOdoo(tripId);
      addToast(result.success ? (result.dry_run ? 'info' : 'success') : 'error', result.message, 8000);
    } catch { addToast('error', 'Failed to sync with Odoo'); }
    setSyncing(false);
  };

  if (loading) {
    return (
      <Layout activePage="Analytics">
        <div className="flex items-center justify-center h-[60vh] flex-col gap-4">
          <span className="material-symbols-outlined text-5xl text-primary animate-pulse">analytics</span>
          <span className="text-body-lg text-on-surface-variant">Calculating budget...</span>
        </div>
      </Layout>
    );
  }

  if (!budget) {
    return (
      <Layout activePage="Analytics">
        <div className="flex items-center justify-center h-[60vh] flex-col gap-4">
          <span className="material-symbols-outlined text-5xl text-error">error</span>
          <p className="text-body-lg text-on-surface-variant">Could not load budget data</p>
          <button
            className="bg-primary text-on-primary px-6 py-3 rounded-full text-label-caps mt-2"
            onClick={() => navigate('/builder')}
          >
            Back to Builder
          </button>
        </div>
      </Layout>
    );
  }

  const totalNights = budget.stops.reduce((s, st) => s + st.nights, 0);
  const costMax = Math.max(budget.total_hotel, budget.total_meals, budget.total_activities, budget.total_transport);

  return (
    <Layout activePage="Analytics">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* ─── Page Header ─── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in-up">
        <div>
          <button
            onClick={() => navigate('/builder')}
            className="text-body-sm text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 mb-3"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Builder
          </button>
          <h1 className="text-[40px] font-['Playfair_Display'] font-bold text-on-surface leading-tight tracking-tight">{budget.trip_name}</h1>
          <p className="text-[16px] text-on-surface-variant mt-2 max-w-2xl">
            {budget.stops.length} destination{budget.stops.length !== 1 ? 's' : ''} &middot; {totalNights} nights &middot; {budget.total_distance_km.toFixed(0)} km total distance
          </p>
        </div>
        <button
          className="bg-secondary text-on-secondary px-6 py-3.5 rounded-full text-label-caps transition-all flex items-center justify-center gap-3 self-start md:self-auto hover:-translate-y-0.5 disabled:opacity-50"
          style={{ boxShadow: '0 4px 15px rgba(83,98,79,0.2)' }}
          onClick={handleSync}
          disabled={syncing}
          id="sync-odoo-btn"
        >
          <span className="material-symbols-outlined text-[18px]">sync</span>
          {syncing ? 'Syncing...' : 'Sync to Odoo ERP'}
        </button>
      </div>

      {/* ─── KPI Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter mb-12">
        <KpiCard
          delay={0.05}
          label="Grand Total"
          value={`$${budget.grand_total.toLocaleString()}`}
          icon="account_balance_wallet"
          accentColor="primary"
          trendText="Full budget estimate"
        />
        <KpiCard
          delay={0.1}
          label="Route Efficiency"
          value={`${budget.route_efficiency_score.toFixed(1)}%`}
          icon="eco"
          accentColor="secondary"
          trend={budget.route_efficiency_score >= 90 ? 'up' : 'down'}
          trendText={budget.route_efficiency_score >= 99.5 ? 'Optimal route' : 'Route can be optimized'}
        />
        <KpiCard
          delay={0.15}
          label="Total Distance"
          value={`${budget.total_distance_km.toFixed(0)} km`}
          icon="route"
          accentColor="tertiary"
          trendText={`${budget.transport_legs?.length || 0} transport legs`}
        />
        <KpiCard
          delay={0.2}
          label="Avg Per Night"
          value={`$${totalNights > 0 ? Math.round(budget.grand_total / totalNights).toLocaleString() : 0}`}
          icon="hotel"
          accentColor="primary"
          trendText={`${totalNights} total nights`}
        />
      </div>

      {/* ─── Visualizations: Pie Chart + Cost Bars ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter mb-12">
        {/* Pie chart */}
        <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] lg:col-span-1 flex flex-col animate-fade-in-up" style={{ animationDelay: '0.1s', opacity: 0, animationFillMode: 'forwards' }}>
          <h3 className="text-[22px] font-['Playfair_Display'] font-bold text-on-surface mb-8">Cost Allocation</h3>
          <div className="flex-grow flex items-center justify-center">
            <CostPieChart budget={budget} />
          </div>
        </div>

        {/* Cost breakdown bars */}
        <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] lg:col-span-2 flex flex-col animate-fade-in-up" style={{ animationDelay: '0.15s', opacity: 0, animationFillMode: 'forwards' }}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[22px] font-['Playfair_Display'] font-bold text-on-surface">Operational Cost Breakdown</h3>
            {budget.suggested_order && (
              <span className="text-[11px] font-bold tracking-widest uppercase text-primary flex items-center gap-1.5 bg-primary-container/20 px-3 py-1.5 rounded-full">
                <span className="material-symbols-outlined text-[14px]">lightbulb</span>
                Reorder suggested
              </span>
            )}
          </div>
          <div className="flex flex-col gap-8 flex-grow justify-center">
            <CostBar label="Hotel & Accommodation" value={budget.total_hotel} maxValue={costMax} color="primary" />
            <CostBar label="Meals & Dining" value={budget.total_meals} maxValue={costMax} color="secondary" />
            <CostBar label="Activities & Experiences" value={budget.total_activities} maxValue={costMax} color="tertiary" />
            <CostBar label="Transport & Transit" value={budget.total_transport} maxValue={costMax} color="outline" />
          </div>
        </div>
      </div>

      {/* ─── Detailed Data Table ─── */}
      <div className="bg-white p-8 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] animate-fade-in-up" style={{ animationDelay: '0.2s', opacity: 0, animationFillMode: 'forwards' }}>
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-[22px] font-['Playfair_Display'] font-bold text-on-surface">Detailed Cost Breakdown</h3>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-xl bg-[#faf6f1] flex items-center justify-center text-on-surface hover:bg-[#f4ebdf] transition-colors active:scale-90">
              <span className="material-symbols-outlined text-[20px]">filter_list</span>
            </button>
          </div>
        </div>
        <CostTable budget={budget} />
      </div>

      {/* ─── Route Optimizer Panel (if suboptimal) ─── */}
      {budget.suggested_order && (
        <div className="mt-8 bg-[#f4f7f2] border border-[#e5ece2] rounded-[32px] p-8 flex items-start gap-5 animate-fade-in-up shadow-[0_4px_20px_rgba(0,0,0,0.02)]" style={{ animationDelay: '0.25s', opacity: 0, animationFillMode: 'forwards' }}>
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
            <span className="material-symbols-outlined text-[#4a6344] text-[24px]">eco</span>
          </div>
          <div>
            <h4 className="text-[18px] text-[#2c3b28] font-bold font-['Playfair_Display'] mb-1">Route Optimization Available</h4>
            <p className="text-[15px] text-[#4a6344]/80">
              Your current route is <strong>{budget.route_efficiency_score.toFixed(0)}%</strong> efficient.
              Suggested optimal order: <strong className="text-[#4a6344]">{budget.suggested_order.join(' \u2192 ')}</strong>
            </p>
          </div>
        </div>
      )}
    </Layout>
  );
}
