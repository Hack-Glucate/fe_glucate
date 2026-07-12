import { addBloodSugarLog, addFoodLog } from './logs';
import { aiApi } from './aiApi';
import { ethers } from 'ethers';

// ABI minimal untuk interaksi Medical Access (mincatat CID / Hash Data)
const MEDICAL_ACCESS_ABI = [
  "function addRecord(string memory _ipfsCid) external"
];
// Ganti dengan alamat kontrak yang sudah dideploy di jaringan uji
const MEDICAL_ACCESS_ADDRESS = process.env.EXPO_PUBLIC_MEDICAL_ACCESS_ADDRESS;
const PAYMENT_TOKEN_ADDRESS   = process.env.EXPO_PUBLIC_PAYMENT_TOKEN_ADDRESS;
const ESCROW_ADDRESS          = process.env.EXPO_PUBLIC_ESCROW_ADDRESS;
const RPC_URL                 = process.env.EXPO_PUBLIC_RPC_URL;

// ABI minimal untuk MockERC20 (misal: IDRX / USDC dummy)
const ERC20_ABI = [
  "function approve(address spender, uint256 amount) public returns (bool)",
  "function balanceOf(address account) public view returns (uint256)"
];

// ABI minimal untuk Escrow Booking
const ESCROW_ABI = [
  "function createBooking(address _doctor, uint256 _amount) external returns (uint256)"
];

/**
 * Mendapatkan dompet lokal (dummy/temporary untuk testing tanpa WalletConnect).
 * Di produksi sejati, ini akan diganti dengan Web3Modal / WalletConnect.
 */
function getLocalWallet() {
  // Dalam simulasi ini, kita pakai dompet acak atau private key dummy.
  // PENTING: JANGAN PERNAH MENYIMPAN PRIVATE KEY DI KODE PRODUKSI!
  const dummyPrivateKey = "0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  const provider = new ethers.JsonRpcProvider(RPC_URL || "http://127.0.0.1:8545");
  return new ethers.Wallet(dummyPrivateKey, provider);
}

/**
 * DataHub Orchestrator
 */
export const DataHub = {
  
  /**
   * Distribusikan data Gula Darah ke:
   * 1. Backend (MySQL)
   * Distribute Blood Sugar data to:
   * 1. Backend (MySQL)
   * 2. AI Engine (Update Prediction)
   * 3. Blockchain (IPFS Hash/CID as Immutable Record)
   */
  distributeBloodSugarLog: async (logData) => {
    console.log("[DataHub] Starting blood sugar log distribution...");
    
    // 1. BACKEND: Save log to main MySQL server
    let beResult = null;
    try {
      beResult = await addBloodSugarLog(logData);
      console.log(" ✅ [Backend] Log saved:", beResult);
    } catch (e) {
      console.error(" ❌ [Backend] Failed:", e);
      throw e;
    }

    // 2. AI ENGINE: Notify AI for latest calculation
    let aiResult = null;
    try {
      // (assuming: we call insight/prediction from AI based on new data)
      console.log(" ✅ [AI] Insight updated (mock)");
    } catch (e) {
      console.warn(" ⚠️ [AI] Insight failed to update:", e);
    }

    // 3. BLOCKCHAIN: Save medical data hash as proof of ownership
    let txHash = null;
    try {
      const wallet = getLocalWallet();
      const contract = new ethers.Contract(MEDICAL_ACCESS_ADDRESS, MEDICAL_ACCESS_ABI, wallet);
      
      // In real app, upload `logData` to IPFS first then get CID (e.g., "Qm123...")
      const dummyIpfsCid = "QmDummyBloodSugarLogHash" + Date.now();
      
      // Uncomment below if RPC Node is active (e.g. Hardhat node)
      /*
      const tx = await contract.addRecord(dummyIpfsCid);
      await tx.wait();
      txHash = tx.hash;
      console.log(" ✅ [Blockchain] Tx successful:", tx.hash);
      */
      txHash = "0xdummy_tx_hash_" + dummyIpfsCid;
      console.log(" ✅ [Blockchain] Tx Simulation successful:", txHash);
      
    } catch (e) {
      console.warn(" ⚠️ [Blockchain] Transaction failed:", e);
    }

    return {
      backend: beResult,
      ai: aiResult,
      blockchain: txHash
    };
  },

  /**
   * Distribute Food data to:
   * 1. Backend (MySQL)
   * 2. AI Engine (Scoring / Insights)
   * 3. Blockchain (Optional: Medical Record / Diet Log)
   */
  distributeFoodLog: async (foodData) => {
    console.log("[DataHub] Starting food log distribution...");
    
    // 1. BACKEND: Save
    let beResult = null;
    try {
      beResult = await addFoodLog(foodData);
      console.log(" ✅ [Backend] Food saved:", beResult);
    } catch (e) {
      console.error(" ❌ [Backend] Failed:", e);
      throw e;
    }

    // 2. AI ENGINE: Nutritional Analysis
    let aiResult = null;
    try {
      console.log(" ✅ [AI] Food analysis success (mock)");
    } catch (e) {
      console.warn(" ⚠️ [AI] Food analysis failed:", e);
    }

    // 3. BLOCKCHAIN
    let txHash = null;
    try {
      const dummyIpfsCid = "QmDummyFoodLogHash" + Date.now();
      txHash = "0xdummy_tx_hash_" + dummyIpfsCid;
      console.log(" ✅ [Blockchain] Tx Food Log Simulation successful:", txHash);
    } catch (e) {
      console.warn(" ⚠️ [Blockchain] Transaction failed:", e);
    }

    return {
      backend: beResult,
      ai: aiResult,
      blockchain: txHash
    };
  }
};
