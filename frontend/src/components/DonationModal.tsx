import React, { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Transaction, SystemProgram, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { X, Send, ShieldAlert, Loader } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Campaign } from './CampaignCard';

interface DonationModalProps {
  campaign: Campaign;
  onClose: () => void;
  onSuccess: () => void;
}

const DonationModal: React.FC<DonationModalProps> = ({ campaign, onClose, onSuccess }) => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();

  const [amount, setAmount] = useState<string>('0.1');
  const [comment, setComment] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [statusText, setStatusText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#00dbe7', '#9d05ff', '#dce1fb']
    });
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected || !publicKey) {
      setError('Please connect your Solana wallet first.');
      return;
    }

    const solAmount = Number(amount);
    if (isNaN(solAmount) || solAmount <= 0) {
      setError('Please enter a valid donation amount.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatusText('Preparing transaction on Devnet...');

    try {
      // 1. Create a SystemProgram transfer transaction
      const recipientPubKey = new PublicKey(campaign.walletAddress);
      
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: recipientPubKey,
          lamports: solAmount * LAMPORTS_PER_SOL,
        })
      );

      setStatusText('Awaiting wallet approval...');
      const signature = await sendTransaction(transaction, connection);

      setStatusText('Confirming transaction on-chain...');
      // Await commitment confirmation
      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        signature,
        blockhash: latestBlockhash.blockhash,
        lastValidBlockHeight: latestBlockhash.lastValidBlockHeight
      }, 'confirmed');

      setStatusText('Securing and verifying on backend...');
      // 2. Submit transaction signature to backend for validation and DB update
      const response = await fetch('http://localhost:5000/api/donations/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          signature,
          campaignId: campaign._id,
          amount: solAmount,
          donorAddress: publicKey.toString(),
          message: comment.trim() || undefined
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Backend verification failed.');
      }

      setStatusText('Transaction verified successfully!');
      triggerConfetti();
      
      // Delay briefly to allow user to see success
      setTimeout(() => {
        setLoading(false);
        onSuccess();
        onClose();
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Transaction rejected or failed. Please check your wallet balance and try again.');
      setLoading(false);
      setStatusText('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div 
        className="glass-panel w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative border border-white/10 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#191f31]/30">
          <div>
            <h3 className="text-xl font-bold text-on-surface font-display-lg">Back this Project</h3>
            <p className="text-on-surface-variant text-xs mt-1">Supporting: {campaign.title}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high border border-white/5 text-on-surface-variant hover:text-white transition-colors"
            disabled={loading}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleDonate} className="p-6 space-y-5">
          
          {/* Wallet State Alert */}
          {!connected && (
            <div className="flex gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Wallet Disconnected</p>
                <p className="text-xs text-amber-400/80 mt-0.5 font-body-md">Please connect your Phantom wallet in the header before proceeding.</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm font-body-md">
              {error}
            </div>
          )}

          {/* Loader Overlay */}
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0c1324]/95 p-6 text-center rounded-2xl">
              <Loader className="h-10 w-10 text-primary-fixed-dim animate-spin mb-4" />
              <h4 className="text-lg font-bold text-on-surface font-display-lg">{statusText}</h4>
              <p className="text-xs text-on-surface-variant mt-1 font-body-md">Please keep this window open and do not refresh.</p>
            </div>
          )}

          {/* Input Fields */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
              Donation Amount (SOL)
            </label>
            <div className="relative rounded-xl overflow-hidden">
              <input
                type="number"
                step="0.01"
                min="0.001"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full glass-input pr-16 text-lg font-bold font-mono"
                placeholder="0.1"
                disabled={loading || !connected}
              />
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                <span className="font-extrabold text-sm text-[#00dbe7] font-label-mono">SOL</span>
              </div>
            </div>
            <p className="text-on-surface-variant/60 text-xs mt-2 font-body-md">
              1 SOL is approximately 1,000,000,000 lamports on Devnet.
            </p>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-on-surface-variant/80 font-bold font-label-mono mb-2">
              Support Comment (Optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full glass-input resize-none"
              placeholder="Leave an encouraging note for the creators..."
              maxLength={150}
              disabled={loading || !connected}
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!connected || loading}
              className="w-full button-gradient text-on-primary-fixed disabled:opacity-50 disabled:pointer-events-none py-3.5 rounded-full font-button-text font-bold flex items-center justify-center gap-2 glow-cyan"
            >
              <Send className="h-4.5 w-4.5" />
              Send Devnet Donation
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default DonationModal;
