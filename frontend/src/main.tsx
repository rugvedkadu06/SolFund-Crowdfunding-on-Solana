import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Buffer polyfill for @solana/web3.js compatibility in browser environments
import { Buffer } from 'buffer';
(window as any).Buffer = Buffer;

// CSS for Wallet Adapter Modal UI
import '@solana/wallet-adapter-react-ui/styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
