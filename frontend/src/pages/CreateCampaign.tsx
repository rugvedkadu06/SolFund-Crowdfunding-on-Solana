import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PlusCircle, Wallet, ArrowLeft, Loader, HelpCircle } from 'lucide-react';

interface CreateCampaignProps {
  navigateTo: (targetPage: 'home' | 'create' | 'detail' | 'dashboard', id: string | null) => void;
}

const CreateCampaign: React.FC<CreateCampaignProps> = ({ navigateTo }) => {
  const { publicKey, connected } = useWallet();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState('1.0');
  const [image, setImage] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Set default recipient address to current connected wallet
  useEffect(() => {
    if (connected && publicKey) {
      setWalletAddress(publicKey.toString());
    }
  }, [connected, publicKey]);

  // Set a default future date for deadline (e.g. 30 days from now)
  useEffect(() => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const dateString = futureDate.toISOString().split('T')[0];
    setDeadline(dateString);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected || !publicKey) {
      setError('Please connect your Solana wallet first.');
      return;
    }

    if (!image) {
      // Pick a random high-quality technology/creative background image if left empty
      const randomImages = [
        'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=1200',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
        'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&q=80&w=1200',
      ];
      setImage(randomImages[Math.floor(Math.random() * randomImages.length)]);
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          subtitle: subtitle.trim(),
          description: description.trim(),
          image: image.trim() || 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=1200',
          goal: Number(goal),
          walletAddress: walletAddress.trim(),
          creatorAddress: publicKey.toString(),
          deadline: new Date(deadline).toISOString()
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create campaign.');
      }

      // Success! Navigate to Home page
      navigateTo('home', null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred. Please verify backend state.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-5 lg:px-20 max-w-3xl">
      
      {/* Return link */}
      <button 
        onClick={() => navigateTo('home', null)}
        className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-[#00dbe7] transition-colors mb-6 font-medium group font-button-text"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        Back to Explore
      </button>

      {/* Main Container Card */}
      <div className="glass-panel p-6 md:p-8 rounded-2xl shadow-2xl relative">
        
        {loading && (
          <div className="absolute inset-0 bg-[#0c1324]/95 z-10 flex flex-col items-center justify-center rounded-2xl p-6 text-center">
            <Loader className="h-10 w-10 text-primary-fixed-dim animate-spin mb-4" />
            <h4 className="text-lg font-bold text-on-surface font-display-lg">Broadcasting Campaign Details...</h4>
            <p className="text-xs text-on-surface-variant mt-1 font-body-md">Caching metadata off-chain for speedy indexing.</p>
          </div>
        )}

        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-primary-fixed-dim/10 border border-primary-fixed-dim/20 flex items-center justify-center text-[#00dbe7]">
            <PlusCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-on-surface font-display-lg tracking-tight">Launch a New Campaign</h2>
            <p className="text-on-surface-variant text-xs mt-1">Propose your idea, set limits, and collect Devnet SOL.</p>
          </div>
        </div>

        {/* Not Connected Overlay */}
        {!connected ? (
          <div className="text-center py-12 px-4 space-y-6">
            <Wallet className="h-14 w-14 text-on-surface-variant/40 mx-auto animate-bounce" />
            <h3 className="text-lg font-bold text-on-surface font-display-lg">Wallet Connection Required</h3>
            <p className="text-on-surface-variant text-sm max-w-sm mx-auto font-body-md">
              Please connect your Phantom Wallet using the connector button in the navigation header to propose a campaign.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm font-body-md">
                {error}
              </div>
            )}

            {/* Campaign Form Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Help Build Solana Space MMO"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full glass-input"
                  maxLength={50}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
                  Short Tagline / Subtitle
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. A decentralized universe utilizing blazingly fast transactions"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full glass-input"
                  maxLength={120}
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
                  Target Goal (SOL)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="w-full glass-input pr-16 font-mono font-bold"
                    placeholder="10.0"
                  />
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <span className="font-extrabold text-sm text-[#00dbe7] font-label-mono">SOL</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
                  Funding Deadline
                </label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full glass-input font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
                  Cover Image URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="e.g. https://images.unsplash.com/... (Left blank for random creative banner)"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full glass-input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
                  Recipient Wallet Address (Funds Payout Destination)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Paste destination public key..."
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="w-full glass-input text-xs font-mono"
                />
                <p className="text-[10px] text-on-surface-variant/70 mt-1 flex items-center gap-1 font-body-md">
                  <HelpCircle className="h-3.5 w-3.5" /> Auto-populated with your connected creator wallet. Payouts arrive directly at this address.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
                  Full Project Description
                </label>
                <textarea
                  rows={6}
                  required
                  placeholder="Tell your story. Why should backers support you? What milestones will you hit?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full glass-input resize-none"
                />
              </div>

            </div>

            <div className="pt-4 border-t border-white/5">
              <button
                type="submit"
                className="w-full button-gradient text-on-primary-fixed py-3.5 rounded-full font-button-text font-bold glow-cyan"
                disabled={loading}
              >
                Publish Campaign to Board
              </button>
            </div>
          </form>
        )}

      </div>

    </div>
  );
};

export default CreateCampaign;
