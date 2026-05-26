import React from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';
import { Compass, PlusCircle, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  page: 'home' | 'create' | 'detail' | 'dashboard';
  navigateTo: (targetPage: 'home' | 'create' | 'detail' | 'dashboard', id: string | null) => void;
}

const Navbar: React.FC<NavbarProps> = ({ page, navigateTo }) => {
  const { connected } = useWallet();

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/60 backdrop-blur-xl border-b border-white/10 shadow-[0_0_20px_rgba(0,219,231,0.1)] py-4">
      <div className="container mx-auto px-5 lg:px-20 flex justify-between items-center">
        
        {/* Brand / Logo */}
        <div 
          onClick={() => navigateTo('home', null)}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="h-8 w-8 md:w-10 md:h-10 rounded-full bg-gradient-to-tr from-[#00dbe7] to-[#9d05ff] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
            <span className="material-symbols-outlined text-[20px] text-on-primary-fixed">bolt</span>
          </div>
          <span className="font-display-lg text-2xl font-bold tracking-tighter text-gradient">
            SolFund
          </span>
        </div>

        {/* Navigation Elements */}
        <nav className="hidden md:flex items-center gap-8 font-button-text">
          <button
            onClick={() => navigateTo('home', null)}
            className={`text-sm font-semibold transition-all duration-300 px-3 py-1 rounded-lg hover:bg-white/5 ${
              page === 'home' ? 'text-primary-fixed-dim font-bold' : 'text-on-surface-variant'
            }`}
          >
            Explore
          </button>

          <button
            onClick={() => navigateTo('create', null)}
            className={`text-sm font-semibold transition-all duration-300 px-3 py-1 rounded-lg hover:bg-white/5 ${
              page === 'create' ? 'text-primary-fixed-dim font-bold' : 'text-on-surface-variant'
            }`}
          >
            Create Campaign
          </button>

          {connected && (
            <button
              onClick={() => navigateTo('dashboard', null)}
              className={`text-sm font-semibold transition-all duration-300 px-3 py-1 rounded-lg hover:bg-white/5 ${
                page === 'dashboard' ? 'text-primary-fixed-dim font-bold' : 'text-on-surface-variant'
              }`}
            >
              Dashboard
            </button>
          )}
        </nav>

        {/* Actions (Wallet Button) */}
        <div className="flex items-center gap-4">
          {/* Mobile Navigation controls */}
          {connected && (
            <button
              onClick={() => navigateTo('dashboard', null)}
              className={`md:hidden p-2 rounded-lg bg-surface-container-high border border-white/5 text-on-surface-variant hover:text-primary-fixed-dim transition-colors ${
                page === 'dashboard' ? 'text-primary-fixed-dim border-primary-fixed-dim/20' : ''
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
            </button>
          )}

          <button
            onClick={() => navigateTo('create', null)}
            className="md:hidden p-2 rounded-lg bg-surface-container-high border border-white/5 text-on-surface-variant hover:text-primary-fixed-dim transition-colors"
          >
            <PlusCircle className="h-5 w-5" />
          </button>

          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
