# ⚡ SolFund | Decentralized Web3 Crowdfunding Platform

[![Solana Devnet](https://img.shields.io/badge/Solana-Devnet-purple?style=for-the-badge&logo=solana&logoColor=white)](https://explorer.solana.com/?cluster=devnet)
[![React](https://img.shields.io/badge/React-18.2-blue?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-cyan?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**SolFund** is a premium, high-aesthetic Web3 crowdfunding dashboard built on the Solana Devnet. It leverages a hybrid off-chain metadata layer and secure on-chain financial pipelines to eliminate costly processing middlemen and enable instant, commission-free, peer-to-peer backing for creators and innovators.

Designed with a state-of-the-art **Glassmorphic Cyberpunk Theme** using **Tailwind CSS v4** and customized connection adapters for the **Phantom Wallet**.

---

## 🌟 Core Features

### 1. Web3 Custody & Transactions
*   **Phantom Wallet Integration**: Seamless, secure connecting states displaying wallet balance and real-time public key configurations.
*   **Direct On-Chain Donations**: Back campaigns using Devnet SOL with immediate P2P settlement directly to creators' custody wallets.
*   **Cryptographic Verification**: Backend signature verification querying the Solana cluster using `@solana/web3.js` to confirm transaction validity, recipient address, and exact lamports to prevent double-spending exploits.

### 2. Rich Social Metadata & Dashboard
*   **Off-Chain Metadata Cache**: MongoDB storage maps detailed project descriptions, media cover art, categories, and deadlines for lightning-fast explore grid queries.
*   **Supporter Timeline**: A live transaction feed displaying donor public keys (shortened dynamically), confirmed SOL contributions, timestamps, and supportive commentary messages.
*   **Advanced Discovery Filters**: Powerful real-time search engine with filters for campaign status (`Active`, `Completed`, `Expired`) and custom sorting (`Newest`, `Highest Goal`, `Most Funded`).
*   **Creator Dashboard Console**: Aggregate private analytical matrices mapping total campaigns launched, aggregate SOL raised, success percentages, and inventory indexes.

---

## 🏗️ Hybrid System Architecture

The platform combines the speed and searchability of Web2 databases with the trustless financial security of the Solana blockchain:

```mermaid
graph TD
    Client["React Frontend (Vite)"]
    Phantom["Phantom Wallet Ext"]
    Devnet["Solana Devnet Cluster"]
    API["Express Backend Service"]
    DB["MongoDB Database"]

    Client -- "1. Requests Wallet Sign" --> Phantom
    Phantom -- "2. Confirms & Returns PublicKey" --> Client
    
    Client -- "3. Submits Campaign Form" --> API
    API -- "4. Caches Metadata Off-Chain" --> DB
    
    Client -- "5. Dispatches SOL Transfer" --> Phantom
    Phantom -- "6. Broadcasts Transaction" --> Devnet
    Devnet -- "7. Yields Tx Signature Hash" --> Phantom
    Phantom -- "8. Confirms State" --> Client
    
    Client -- "9. Requests verification {signature, campaignId}" --> API
    API -- "10. Fetches ParseTransaction" --> Devnet
    Devnet -- "11. Tx Details (Sender, Recipient, Amount)" --> API
    API -- "12. Validates & Increments Raised Total" --> DB
    API -- "13. Returns HTTP 200 Confetti Success" --> Client
```

---

## 💻 Technical Stack

### Frontend Application
*   **Core Framework**: React (Vite-based) with TypeScript.
*   **Styling Engine**: Tailwind CSS v4.0 (leveraging the new `@theme` configurations, custom glass paneling, and neon cyan glows).
*   **Web3 Libraries**:
    *   `@solana/web3.js` (cluster RPC queries).
    *   `@solana/wallet-adapter-react` & `@solana/wallet-adapter-react-ui` (connected providers & UI modules).
    *   `@solana/wallet-adapter-wallets` (Phantom Wallet adapter wrappers).
*   **Visual Assets**: Lucide Icons, Google Outfit & Inter typography, and Canvas-Confetti triggers.

### Backend Services
*   **Runtime Runtime**: Node.js with Express.js.
*   **TypeScript Compilers**: `ts-node-dev` for responsive dev reloads and `tsc` for production compile.
*   **Database Management**: MongoDB utilizing Mongoose schemas to cache campaign details, duplicate spend signature constraints, and backer comment registries.

---

## 🛠️ Local Installation & Setup

Follow these steps to run both the API backend and the React frontend on your local machine.

### Prerequisites
- **Node.js (v18+)**
- **MongoDB** running locally at `mongodb://127.0.0.1:27017/sol_crowd` (or custom URL).
- **Phantom Wallet** browser extension set to **Developer Settings -> Testnet/Devnet**.
- Test SOL requested from the [Solana Faucet](https://faucet.solana.com/).

### 1. Clone & Configure the Workspace
```bash
git clone <your-repo-url> solfund
cd solfund
```

### 2. Run the Express Backend Service
1. Navigate to the backend folder and install packages:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file inside `backend/` and add your environment variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/sol_crowd
   SOLANA_RPC_URL=https://api.devnet.solana.com
   ```
3. Boot the development server:
   ```bash
   npm run dev
   ```
   *The console will output: `MongoDB connected successfully.` and `Server running in development mode on port 5000`.*

### 3. Run the Vite Frontend Web App
1. Open a new terminal window, navigate to the frontend folder, and install packages (use `--ignore-scripts` to cleanly bypass native script compilers):
   ```bash
   cd frontend
   npm install --ignore-scripts
   ```
2. Install the native Windows platform binary for Esbuild to support Vite compiling:
   ```bash
   npm install -D @esbuild/win32-x64
   ```
3. Boot the React development server:
   ```bash
   npm run dev
   ```
   *Open **`http://localhost:5173`** in your browser to view and test the platform.*

---

## 🔒 Cryptographic Transaction Verification Flow
To secure backing timelines, the Express backend verifies transactions cryptographically before updating database records:
1. When a donation completes inside the Phantom Wallet, the frontend captures the **Transaction Signature (Hash)**.
2. The frontend dispatches a verification request: `POST /api/donations/verify`.
3. The backend uses Mongoose to check if the transaction hash is already inside the database. **This prevents double-spend and signature replay exploits.**
4. The backend queries the Solana Devnet RPC using `connection.getParsedTransaction(signature)`.
5. It validates:
   - The transaction execution was a **success**.
   - The **recipient wallet address** matches the exact Campaign's payout wallet address.
   - The **lamports transferred** match the requested donation amount.
6. Once verified, Mongoose increments the campaign's `raised` value in MongoDB, records the donation and comment, and returns HTTP 200.

---

## 🗺️ Smart Contract Roadmap (Phase 3)
In upcoming releases, the platform will migrate its backing and escrow features fully on-chain:
- **Anchor Framework**: Writing custom Rust programs to instantiate escrow vault custody accounts.
- **Milestone Releases**: Locking campaign funds in an on-chain vault, releasing segments only upon successful voting approvals from backers.
- **Automatic Refund Mechanisms**: Allowing backers to claim refunds directly from the escrow vault if a project fails to meet its goals before the deadline.

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
