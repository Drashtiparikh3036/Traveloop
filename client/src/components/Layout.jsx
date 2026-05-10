// Shared nav shell: top bar + sidebar

import { useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
  { icon: 'architecture',      label: 'Builder',      path: '/builder' },
  { icon: 'analytics',         label: 'Analytics',    path: '/analytics' },
  { icon: 'inventory_2',       label: 'Logistics',    path: '/logistics' },
  { icon: 'payments',          label: 'Budget',       path: '/budget' },
  { icon: 'workspace_premium', label: 'Achievements', path: '/achievements' },
];

export default function Layout({ children, activePage = 'Builder' }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-on-background">

      <header
        className="fixed top-0 w-full z-50 flex justify-between items-center h-20 shadow-nav"
        style={{ background: 'rgba(255,248,243,0.6)', backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)' }}
      >
        <div className="flex items-center gap-8 pl-margin-mobile md:pl-margin-desktop">
          <span
            className="text-headline-sm tracking-tight text-primary cursor-pointer"
            onClick={() => navigate('/builder')}
          >
            Traveloop
          </span>
          <nav className="hidden md:flex gap-6">
            <a href="#" onClick={(e) => { e.preventDefault(); alert('Global View module loading...'); }} className="text-body-md text-on-surface-variant hover:text-primary transition-all duration-300 hover:-translate-y-0.5 active:scale-95">Global View</a>
            <a href="#" onClick={(e) => { e.preventDefault(); alert('Partners module loading...'); }} className="text-body-md text-on-surface-variant hover:text-primary transition-all duration-300 hover:-translate-y-0.5 active:scale-95">Partners</a>
            <a href="#" onClick={(e) => { e.preventDefault(); alert('Insights module loading...'); }} className="text-body-md text-on-surface-variant hover:text-primary transition-all duration-300 hover:-translate-y-0.5 active:scale-95">Insights</a>
          </nav>
        </div>
        <div className="flex items-center gap-4 pr-margin-mobile md:pr-margin-desktop">
          <button
            onClick={() => alert('Help Center opening...')}
            className="hidden md:flex text-body-md text-on-surface-variant hover:text-primary transition-all duration-300 active:scale-95 hover:-translate-y-0.5"
          >
            Help
          </button>
          <button
            className="bg-primary text-on-primary px-6 py-2.5 rounded-full text-label-caps transition-transform active:scale-95 hover:shadow-md"
            onClick={() => {
              if (window.location.pathname === '/builder' || window.location.pathname === '/') {
                window.location.reload();
              } else {
                navigate('/builder');
              }
            }}
          >
            New Trip
          </button>
          <div className="w-10 h-10 rounded-full bg-surface-container overflow-hidden ml-2 shadow-sm border border-outline-variant/30">
            <div className="w-full h-full bg-gradient-to-br from-primary-container to-primary flex items-center justify-center text-on-primary text-xs font-bold">
              U
            </div>
          </div>
        </div>
      </header>


      <aside
        className="fixed left-0 top-20 h-[calc(100vh-80px)] w-64 hidden md:flex flex-col py-8 gap-4 z-40 border-r border-outline-variant/20"
        style={{ background: 'rgba(251,242,233,0.8)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}
      >
        <div className="px-8 mb-6">
          <div className="w-12 h-12 rounded-lg bg-surface-container-highest flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              travel_explore
            </span>
          </div>
          <h2 className="text-headline-sm text-on-surface">Dashboard</h2>
          <p className="text-body-sm text-on-surface-variant mt-1">Trip Planner</p>
        </div>

        <nav className="flex-1 flex flex-col gap-2 px-4">
          {NAV_ITEMS.map(item => {
            const isActive = item.label === activePage;
            return (
              <a
                key={item.label}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (item.path) navigate(item.path);
                }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 active:scale-95 ${
                  isActive
                    ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/20 shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:translate-x-1'
                }`}
              >
                <span className="material-symbols-outlined text-[20px] transition-transform">{item.icon}</span>
                <span className="text-body-sm">{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="px-6 mt-auto">
          <button 
            onClick={() => alert('Support ticket system connecting...')}
            className="w-full py-3 px-4 border border-outline text-on-surface rounded-xl text-label-caps hover:bg-surface-container hover:shadow-sm transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
          >
            Request Support
          </button>
        </div>
      </aside>


      <main className="pb-20 min-h-screen" style={{ paddingTop: '160px', paddingLeft: '16px', paddingRight: '16px' }}>
        <div className="hidden md:block" style={{ position: 'fixed', top: 0, left: 0, width: 0, height: 0 }} />
        <style>{`@media (min-width: 768px) { main { padding-left: 320px !important; padding-right: 64px !important; } }`}</style>
        {children}
      </main>
    </div>
  );
}
