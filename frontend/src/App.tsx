import { useState, useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CreateCampaign from './pages/CreateCampaign';
import CampaignDetail from './pages/CampaignDetail';
import Dashboard from './pages/Dashboard';

const endpoint = 'https://api.devnet.solana.com';

function App() {
  const [page, setPage] = useState<'home' | 'create' | 'detail' | 'dashboard'>('home');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);

  // Initialize Phantom Wallet Adapter
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);

  const navigateTo = (targetPage: 'home' | 'create' | 'detail' | 'dashboard', id: string | null = null) => {
    if (id) setSelectedCampaignId(id);
    setPage(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="min-h-screen bg-slate-950 flex flex-col selection:bg-cyan-500/30">
            {/* Ambient background glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[120px] pointer-events-none -z-10" />
            <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none -z-10" />

            <Navbar page={page} navigateTo={navigateTo} />

            <main className="flex-grow py-12 relative">
              {page === 'home' && <Home navigateTo={navigateTo} />}
              {page === 'create' && <CreateCampaign navigateTo={navigateTo} />}
              {page === 'detail' && selectedCampaignId && (
                <CampaignDetail campaignId={selectedCampaignId} navigateTo={navigateTo} />
              )}
              {page === 'dashboard' && <Dashboard navigateTo={navigateTo} />}
            </main>

            <footer className="border-t border-slate-900 bg-slate-950/60 backdrop-blur-md py-6 text-center text-slate-500 text-sm">
              <div className="container">
                <p>© {new Date().getFullYear()} SolFund. Built on Solana Devnet. Empowering decentralized backing.</p>
              </div>
            </footer>
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default App;
