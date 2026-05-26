import React, { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { LayoutDashboard, Wallet, Loader, CheckCircle, Clock, Percent, Coins } from 'lucide-react';
import { Campaign } from '../components/CampaignCard';

interface DashboardProps {
  navigateTo: (targetPage: 'home' | 'create' | 'detail' | 'dashboard', id: string | null) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ navigateTo }) => {
  const { publicKey, connected } = useWallet();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCreatorCampaigns = async () => {
    if (!publicKey) return;

    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`http://localhost:5000/api/campaigns/creator/${publicKey.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve dashboard stats.');
      }
      const data = await response.json();
      setCampaigns(data);
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to the backend server. Please verify the backend is online.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (connected && publicKey) {
      fetchCreatorCampaigns();
    }
  }, [connected, publicKey]);

  // Compute analytics metrics
  const totalRaised = campaigns.reduce((acc, camp) => acc + camp.raised, 0);
  const totalGoal = campaigns.reduce((acc, camp) => acc + camp.goal, 0);
  const activeCount = campaigns.filter(camp => camp.status === 'active').length;
  const completedCount = campaigns.filter(camp => camp.status === 'completed' || camp.raised >= camp.goal).length;
  
  const aggregateProgressPercent = totalGoal > 0 
    ? Math.min(Math.round((totalRaised / totalGoal) * 100), 100) 
    : 0;

  const shortenAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="container mx-auto px-5 lg:px-20 space-y-8 animate-fade-in">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-on-surface flex items-center gap-2 font-display-lg tracking-tight">
            <LayoutDashboard className="h-6 w-6 text-primary-fixed-dim" /> Creator Dashboard
          </h2>
          <p className="text-on-surface-variant text-xs mt-1">Manage and track your active proposals and on-chain funding totals.</p>
        </div>

        {connected && publicKey && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0c1324]/60 border border-white/5 text-xs font-mono text-on-surface-variant">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Connected: {shortenAddress(publicKey.toString())}</span>
          </div>
        )}
      </div>

      {/* Disconnected Notice */}
      {!connected ? (
        <div className="glass-panel p-16 text-center rounded-2xl max-w-lg mx-auto space-y-6">
          <Wallet className="h-14 w-14 text-on-surface-variant/40 mx-auto animate-bounce" />
          <h3 className="text-lg font-bold text-on-surface font-display-lg">Connect Wallet to View Dashboard</h3>
          <p className="text-on-surface-variant text-sm max-w-xs mx-auto font-body-md">
            Please link your Phantom wallet to retrieve your personalized dashboard statistics, analytics, and list of owned campaigns.
          </p>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader className="h-10 w-10 text-primary-fixed-dim animate-spin mb-4" />
          <span className="text-on-surface-variant text-sm font-medium font-body-md">Aggregating creator stats...</span>
        </div>
      ) : (
        /* Creator Content */
        <div className="space-y-8">
          
          {/* Metrics Dashboard Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Stat 1: Total Raised */}
            <div className="glass-panel p-5 flex items-center justify-between shadow-lg">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-on-surface-variant/60 tracking-wider font-label-mono">Total Raised</span>
                <h4 className="text-2xl font-black text-primary-fixed-dim font-mono">{totalRaised.toFixed(3)} SOL</h4>
              </div>
              <div className="p-3 rounded-xl bg-primary-fixed-dim/10 text-primary-fixed-dim">
                <Coins className="h-5 w-5" />
              </div>
            </div>

            {/* Stat 2: Success Rate */}
            <div className="glass-panel p-5 flex items-center justify-between shadow-lg">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-on-surface-variant/60 tracking-wider font-label-mono">Aggregate Goal Progress</span>
                <h4 className="text-2xl font-black text-secondary font-mono">{aggregateProgressPercent}%</h4>
              </div>
              <div className="p-3 rounded-xl bg-secondary/10 text-secondary">
                <Percent className="h-5 w-5" />
              </div>
            </div>

            {/* Stat 3: Active Campaigns */}
            <div className="glass-panel p-5 flex items-center justify-between shadow-lg">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-on-surface-variant/60 tracking-wider font-label-mono">Active Campaigns</span>
                <h4 className="text-2xl font-black text-amber-400 font-mono">{activeCount}</h4>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
                <Clock className="h-5 w-5" />
              </div>
            </div>

            {/* Stat 4: Fully Funded Projects */}
            <div className="glass-panel p-5 flex items-center justify-between shadow-lg">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-on-surface-variant/60 tracking-wider font-label-mono">Fully Funded</span>
                <h4 className="text-2xl font-black text-emerald-400 font-mono">{completedCount}</h4>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
                <CheckCircle className="h-5 w-5" />
              </div>
            </div>

          </div>

          {/* User's Project List Table */}
          <div className="glass-panel rounded-2xl shadow-xl overflow-hidden">
            <div className="p-5 border-b border-white/5 bg-[#191f31]/30">
              <h3 className="font-bold text-on-surface font-display-lg">Your Campaign Inventory ({campaigns.length})</h3>
            </div>

            {campaigns.length === 0 ? (
              <div className="p-12 text-center text-on-surface-variant text-sm font-body-md">
                You haven't launched any crowdfunding campaigns yet.
                <button
                  onClick={() => navigateTo('create', null)}
                  className="button-gradient text-on-primary-fixed block mt-4 mx-auto px-6 py-2.5 rounded-full text-xs font-bold font-button-text glow-cyan"
                >
                  Create Your First Campaign
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-on-surface divide-y divide-white/5">
                  <thead className="bg-[#070d1f] text-[10px] uppercase font-bold text-on-surface-variant/60 tracking-wider font-label-mono">
                    <tr>
                      <th className="p-4">Project</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Target Goal</th>
                      <th className="p-4">Amount Raised</th>
                      <th className="p-4">Progress</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 bg-[#0c1324]/20">
                    {campaigns.map((camp) => {
                      const pct = Math.min(Math.round((camp.raised / camp.goal) * 100), 100);
                      const isComp = camp.status === 'completed' || camp.raised >= camp.goal;
                      
                      return (
                        <tr key={camp._id} className="hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <div className="font-bold text-on-surface font-display-lg">{camp.title}</div>
                            <div className="text-on-surface-variant text-[10px] mt-0.5 line-clamp-1 max-w-xs font-body-md">{camp.subtitle}</div>
                          </td>
                          <td className="p-4">
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                              camp.status === 'completed' || isComp
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : camp.status === 'expired'
                                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                  : 'bg-[#00dbe7]/10 border-[#00dbe7]/20 text-primary-fixed-dim'
                            }`}>
                              {camp.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 font-mono font-bold text-on-surface">{camp.goal} SOL</td>
                          <td className="p-4 font-mono font-bold text-[#00dbe7]">{camp.raised.toFixed(3)} SOL</td>
                          <td className="p-4 w-40">
                            <div className="flex items-center gap-2">
                              <div className="progress-bar-container flex-grow">
                                <div className="progress-bar-fill progress-fill" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-[10px] font-bold text-on-surface-variant font-mono">{pct}%</span>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => navigateTo('detail', camp._id)}
                              className="glass-panel py-1.5 px-3.5 rounded-full text-xs font-bold text-on-surface hover:border-[#00dbe7]/30 transition-all font-button-text"
                            >
                              Manage / View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};

export default Dashboard;
