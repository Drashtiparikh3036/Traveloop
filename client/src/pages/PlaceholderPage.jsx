import Layout from '../components/Layout';
import { useNavigate } from 'react-router-dom';

export default function PlaceholderPage({ title, description, icon, activePage }) {
  const navigate = useNavigate();

  return (
    <Layout activePage={activePage}>
      <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in-up">
        <div className="bg-white rounded-[32px] p-12 shadow-[0_8px_30px_rgba(0,0,0,0.04)] text-center max-w-lg mx-auto w-full flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-[#faf6f1] flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-[40px] text-[#775a19]">
              {icon}
            </span>
          </div>
          
          <h1 className="text-[36px] font-['Playfair_Display'] font-bold text-on-surface mb-3 leading-tight">
            {title}
          </h1>
          
          <p className="text-[15px] text-on-surface-variant mb-8 leading-relaxed">
            {description}
          </p>

          <button
            onClick={() => navigate('/builder')}
            className="bg-[#775a19] text-white px-8 py-3.5 rounded-[14px] text-[15px] font-medium hover:bg-[#684e15] transition-all duration-300 shadow-[0_4px_15px_rgba(119,90,25,0.2)] active:scale-[0.98]"
          >
            Return to Builder
          </button>
        </div>
      </div>
    </Layout>
  );
}
