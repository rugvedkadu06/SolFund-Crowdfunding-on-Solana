import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Loader, Calendar, ShieldCheck } from 'lucide-react';
import CampaignCard, { Campaign } from '../components/CampaignCard';

interface HomeProps {
  navigateTo: (targetPage: 'home' | 'create' | 'detail' | 'dashboard', id: string | null) => void;
}

const Home: React.FC<HomeProps> = ({ navigateTo }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [status, setStatus] = useState<string>('active');
  const [sort, setSort] = useState<string>('newest');
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (status !== 'all') queryParams.append('status', status);
      if (sort) queryParams.append('sort', sort);

      const response = await fetch(`http://localhost:5000/api/campaigns?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch campaigns from server.');
      }
      
      const data = await response.json();
      setCampaigns(data);
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to the backend server. Please verify the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCampaigns();
    }, 400); // Debounce searches slightly

    return () => clearTimeout(delayDebounceFn);
  }, [search, status, sort]);

  return (
    <div className="container mx-auto px-5 lg:px-20 flex flex-col gap-16">
      
      {/* Hero Section */}
      <section className="relative min-h-[65vh] flex flex-col items-center justify-center text-center py-12 space-y-8">
        {/* Absolute Glowing Radial Background */}
        <div className="absolute inset-0 radial-glow -z-10 pointer-events-none" />
        
        {/* Glow Tag */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-panel border border-primary-fixed-dim/20 text-primary-fixed-dim font-label-mono text-sm uppercase tracking-wider">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-fixed-dim opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-fixed-dim"></span>
          </span>
          Live on Mainnet Beta
        </div>

        <h1 className="font-display-lg text-4xl lg:text-[64px] font-bold text-on-surface leading-tight tracking-tighter">
          Fund the Future of <br/> <span className="text-gradient">Web3 on Solana</span>
        </h1>
        
        <p className="font-body-lg text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
          Launch premium crowdfunding campaigns using Devnet SOL. Zero processing commissions, immediate cryptographic transfers, and transparent donation reporting.
        </p>

        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <button 
            onClick={() => navigateTo('create', null)}
            className="button-gradient text-on-primary-fixed px-8 py-3.5 rounded-full font-button-text font-bold active:scale-95 transition-transform"
          >
            Launch Campaign
          </button>
          <a 
            href="#explore"
            className="glass-panel text-on-surface hover:border-primary-fixed-dim/30 px-8 py-3.5 rounded-full font-button-text font-bold transition-all duration-300"
          >
            Explore Projects
          </a>
        </div>
      </section>

      {/* Feature Value Props */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-panel p-6 rounded-2xl flex items-start gap-4 shadow-lg">
          <div className="p-3 rounded-xl bg-primary-fixed-dim/10 border border-primary-fixed-dim/20 text-primary-fixed-dim shrink-0">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-200">Secured On-Chain</h4>
            <p className="text-sm text-on-surface-variant leading-relaxed">Every donation is registered securely on the Solana Devnet blockchain ledger.</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-start gap-4 shadow-lg">
          <div className="p-3 rounded-xl bg-[#dfb7ff]/10 border border-[#dfb7ff]/20 text-[#dfb7ff] shrink-0">
            <SlidersHorizontal className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-200">Decentralized Metadata</h4>
            <p className="text-sm text-on-surface-variant leading-relaxed">Hybrid off-chain indexing allows rapid discoverability, filtering, and social feedback.</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-start gap-4 shadow-lg">
          <div className="p-3 rounded-xl bg-[#00f2ff]/10 border border-[#00f2ff]/20 text-[#00f2ff] shrink-0">
            <Calendar className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-slate-200">Zero Middlemen Fees</h4>
            <p className="text-sm text-on-surface-variant leading-relaxed">Direct peer-to-peer funding. Backers send funds directly to creators' own custody wallets.</p>
          </div>
        </div>
      </section>

      {/* Explore Section */}
      <section id="explore" className="flex flex-col gap-8 pt-12 border-t border-white/10">
        
        {/* Filter Controls Header */}
        <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-on-surface font-display-lg tracking-tight">Explore Active Campaigns</h2>
            <p className="text-on-surface-variant text-xs mt-1">Find and support revolutionary open-source projects.</p>
          </div>

          <div className="flex flex-wrap gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative flex-grow lg:flex-none lg:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
              <input
                type="text"
                placeholder="Search campaigns..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full glass-input pl-10 pr-4 py-2.5 text-sm"
              />
            </div>

            {/* Status Filter */}
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="glass-input py-2.5 px-4 text-sm bg-surface-container font-medium cursor-pointer border border-white/5"
            >
              <option value="active">Active Campaigns</option>
              <option value="completed">Completed</option>
              <option value="expired">Expired</option>
              <option value="all">All Statuses</option>
            </select>

            {/* Sort Filter */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="glass-input py-2.5 px-4 text-sm bg-surface-container font-medium cursor-pointer border border-white/5"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="goal_desc">Sort: Highest Goal</option>
              <option value="goal_asc">Sort: Lowest Goal</option>
              <option value="progress">Sort: Most Funded</option>
            </select>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="glass-panel p-8 text-center max-w-xl mx-auto space-y-4 border-rose-500/20">
            <p className="text-rose-400 font-semibold">{error}</p>
            <button 
              onClick={fetchCampaigns}
              className="glass-panel py-2 px-6 text-xs text-on-surface hover:border-primary-fixed-dim/30 rounded-full transition-all"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Loader Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="h-10 w-10 text-primary-fixed-dim animate-spin mb-4" />
            <span className="text-on-surface-variant text-sm font-medium">Fetching campaigns index...</span>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="glass-panel p-16 text-center rounded-2xl border border-white/10 max-w-lg mx-auto">
            <span className="material-symbols-outlined text-[48px] text-on-surface-variant/40 mb-4">favorite</span>
            <h3 className="text-lg font-bold text-on-surface">No campaigns found</h3>
            <p className="text-on-surface-variant text-sm mt-1 max-w-xs mx-auto">Try refining your search parameters or make the very first campaign!</p>
            <button 
              onClick={() => navigateTo('create', null)}
              className="button-gradient text-on-primary-fixed mt-6 px-6 py-2.5 rounded-full text-xs font-bold font-button-text"
            >
              Create Campaign
            </button>
          </div>
        ) : (
          /* Cards Grid */
          <div className="campaign-grid">
            {campaigns.map((camp) => (
              <CampaignCard
                key={camp._id}
                campaign={camp}
                onClick={() => navigateTo('detail', camp._id)}
              />
            ))}
          </div>
        )}

      </section>

    </div>
  );
};

export default Home;
