import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Coins, User, Users, MessageSquare, ExternalLink, Loader } from 'lucide-react';
import { Campaign } from '../components/CampaignCard';
import DonationModal from '../components/DonationModal';

interface CampaignDetailProps {
  campaignId: string;
  navigateTo: (targetPage: 'home' | 'create' | 'detail' | 'dashboard', id: string | null) => void;
}

interface DonationLog {
  _id: string;
  donorAddress: string;
  amount: number;
  signature: string;
  message?: string;
  timestamp: string;
}

const CampaignDetail: React.FC<CampaignDetailProps> = ({ campaignId, navigateTo }) => {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [donations, setDonations] = useState<DonationLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDonateOpen, setIsDonateOpen] = useState<boolean>(false);

  const fetchCampaignDetail = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch campaign metadata
      const campResponse = await fetch(`http://localhost:5000/api/campaigns/${campaignId}`);
      if (!campResponse.ok) {
        throw new Error('Campaign not found or server is offline.');
      }
      const campData = await campResponse.json();
      setCampaign(campData);

      // Fetch campaign donations
      const donResponse = await fetch(`http://localhost:5000/api/donations/campaign/${campaignId}`);
      if (donResponse.ok) {
        const donData = await donResponse.json();
        setDonations(donData);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaignDetail();
  }, [campaignId]);

  if (loading) {
    return (
      <div className="container mx-auto px-5 lg:px-20 flex flex-col items-center justify-center py-32">
        <Loader className="h-10 w-10 text-primary-fixed-dim animate-spin mb-4" />
        <span className="text-on-surface-variant text-sm font-medium">Retrieving campaign stats & timeline...</span>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="container mx-auto px-5 lg:px-20 max-w-xl text-center py-20 space-y-6">
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300">
          {error || 'Campaign not found.'}
        </div>
        <button 
          onClick={() => navigateTo('home', null)}
          className="glass-panel px-6 py-2.5 rounded-full text-sm font-bold text-on-surface transition-all hover:border-white/20"
        >
          Return to Explore
        </button>
      </div>
    );
  }

  const percentage = Math.min(Math.round((campaign.raised / campaign.goal) * 100), 100);
  
  const getDaysRemaining = () => {
    const diff = new Date(campaign.deadline).getTime() - new Date().getTime();
    if (diff <= 0) return 'Funding Ended';
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days === 1 ? '1 Day Left' : `${days} Days Left`;
  };

  const shortenAddress = (addr: string) => {
    if (!addr || addr.length < 10) return addr;
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const isClosed = campaign.status !== 'active';

  return (
    <div className="container mx-auto px-5 lg:px-20 max-w-6xl space-y-8 animate-fade-in">
      
      {/* Return Navigation */}
      <button 
        onClick={() => navigateTo('home', null)}
        className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary-fixed-dim transition-colors font-medium group font-button-text"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Explore
      </button>

      {/* Main Campaign Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side Details Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Visual Image Banner */}
          <div className="relative h-72 md:h-[400px] rounded-2xl overflow-hidden border border-white/5 shadow-xl bg-surface-container">
            <img 
              src={campaign.image} 
              alt={campaign.title} 
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=1200';
              }}
            />
            
            {/* Status absolute tag */}
            <div className="absolute top-4 right-4">
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-md border ${
                campaign.status === 'completed' 
                  ? 'bg-emerald-500/25 border-emerald-500/30 text-emerald-400'
                  : campaign.status === 'expired'
                    ? 'bg-rose-500/25 border-rose-500/30 text-rose-400'
                    : 'bg-[#00dbe7]/25 border-[#00dbe7]/30 text-primary-fixed-dim'
              }`}>
                {campaign.status.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Heading Details */}
          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold text-on-surface font-display-lg tracking-tight">{campaign.title}</h1>
            <p className="text-on-surface-variant text-lg leading-relaxed">{campaign.subtitle}</p>
          </div>

          {/* Full Markdown/Description Panel */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold text-on-surface border-b border-white/5 pb-3 flex items-center gap-2 font-display-lg">
              <Coins className="h-5 w-5 text-primary-fixed-dim" /> Project Description & Story
            </h3>
            
            <div className="text-on-surface-variant text-sm md:text-base leading-relaxed space-y-4 whitespace-pre-line font-body-md">
              {campaign.description}
            </div>
          </div>

          {/* Backers / Donation Commentary timeline */}
          <div className="glass-panel p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold text-on-surface border-b border-white/5 pb-3 flex items-center gap-2 font-display-lg">
              <MessageSquare className="h-5 w-5 text-secondary" /> Supporter Timeline ({donations.length})
            </h3>

            {donations.length === 0 ? (
              <div className="text-center py-10 text-on-surface-variant/60 text-sm">
                No donations received yet. Be the first backer!
              </div>
            ) : (
              <div className="space-y-4 divide-y divide-white/5">
                {donations.map((don, idx) => (
                  <div key={don._id} className={`pt-4 ${idx === 0 ? 'pt-0' : ''} space-y-2`}>
                    <div className="flex justify-between items-start text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-on-surface font-mono">
                        <User className="h-3.5 w-3.5 text-on-surface-variant/60" />
                        {shortenAddress(don.donorAddress)}
                      </div>
                      
                      <div className="text-right">
                        <span className="font-extrabold text-[#00dbe7] text-sm font-mono">{don.amount} SOL</span>
                        <span className="block text-[10px] text-on-surface-variant/60 mt-0.5 font-label-mono">
                          {new Date(don.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {don.message && (
                      <p className="text-sm text-on-surface bg-[#0c1324]/40 p-3 rounded-lg border border-white/5 italic">
                        "{don.message}"
                      </p>
                    )}

                    <div className="text-[10px] text-on-surface-variant/50 flex items-center gap-1">
                      <span>Tx Signature:</span>
                      <a 
                        href={`https://explorer.solana.com/tx/${don.signature}?cluster=devnet`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#00dbe7] hover:underline flex items-center gap-0.5 font-mono"
                      >
                        {don.signature.slice(0, 16)}... <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Side Stats & Actions Sidebar */}
        <div className="space-y-6">
          
          <div className="glass-panel p-6 rounded-2xl shadow-xl space-y-6">
            
            {/* Primary Metrics */}
            <div className="space-y-4">
              <div>
                <span className="block text-xs uppercase tracking-wider text-on-surface-variant/60 font-bold font-label-mono">Total Raised</span>
                <span className="text-3xl font-black text-primary-fixed-dim font-mono">{campaign.raised.toFixed(3)} SOL</span>
                <span className="text-xs text-on-surface-variant block mt-0.5 font-body-md">
                  of {campaign.goal} SOL target ({percentage}%)
                </span>
              </div>

              {/* Progress visual */}
              <div className="progress-bar-container">
                <div 
                  className="progress-bar-fill progress-fill" 
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>

            {/* Sub-Metrics grid */}
            <div className="grid grid-cols-2 gap-4 border-t border-b border-white/5 py-4 font-label-mono">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-on-surface-variant/60" />
                <div>
                  <span className="block text-[10px] uppercase text-on-surface-variant/60 font-bold">Backers</span>
                  <span className="text-sm font-bold text-on-surface">{donations.length}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-on-surface-variant/60" />
                <div>
                  <span className="block text-[10px] uppercase text-on-surface-variant/60 font-bold">Time Left</span>
                  <span className="text-sm font-bold text-on-surface">{getDaysRemaining()}</span>
                </div>
              </div>
            </div>

            {/* Campaign info block */}
            <div className="text-xs space-y-2 text-on-surface-variant font-body-md">
              <div className="flex justify-between">
                <span>Creator:</span>
                <span className="font-mono text-on-surface">{shortenAddress(campaign.creatorAddress)}</span>
              </div>
              <div className="flex justify-between">
                <span>Payout Destination:</span>
                <span className="font-mono text-on-surface">{shortenAddress(campaign.walletAddress)}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Deadline:</span>
                <span className="font-mono">{new Date(campaign.deadline).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Back CTA Button */}
            <button
              onClick={() => setIsDonateOpen(true)}
              disabled={isClosed}
              className="w-full button-gradient text-on-primary-fixed py-3.5 rounded-full text-sm uppercase tracking-wider font-extrabold disabled:opacity-50 font-button-text flex items-center justify-center gap-2 glow-cyan"
            >
              {isClosed ? 'Funding Closed' : 'Back this Project'}
            </button>

          </div>

          {/* Informational Notice */}
          <div className="p-4 rounded-xl bg-primary-fixed-dim/5 border border-primary-fixed-dim/10 text-xs text-on-surface-variant space-y-1.5 leading-relaxed font-body-md">
            <span className="font-bold text-primary-fixed-dim block font-display-lg">⚡ Devnet Network Notice</span>
            <span>All contributions occur using SOL on the Solana Devnet. Transactions represent safe test balances, not real funds. Track on-chain signatures instantly.</span>
          </div>

        </div>

      </div>

      {/* Floating Donation Modal trigger */}
      {isDonateOpen && (
        <DonationModal
          campaign={campaign}
          onClose={() => setIsDonateOpen(false)}
          onSuccess={fetchCampaignDetail}
        />
      )}

    </div>
  );
};

export default CampaignDetail;
