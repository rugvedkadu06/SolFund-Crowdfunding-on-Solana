import { Connection } from '@solana/web3.js';

const RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
const connection = new Connection(RPC_URL, 'confirmed');

interface VerificationResult {
  success: boolean;
  reason?: string;
  senderAddress?: string;
  transferredAmountSol?: number;
}

/**
 * Verifies that a transaction signature matches a valid, successful SOL transfer
 * to the expected recipient address for the expected amount.
 */
export const verifyTransaction = async (
  signature: string,
  expectedRecipient: string,
  expectedAmountSol: number
): Promise<VerificationResult> => {
  try {
    const tx = await connection.getParsedTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0
    });

    if (!tx) {
      return { success: false, reason: 'Transaction not found on Solana Network.' };
    }

    // Check if the transaction failed
    if (tx.meta?.err) {
      return { success: false, reason: 'The transaction on-chain execution status was a failure.' };
    }

    let foundTransfer = false;
    let transferredAmountSol = 0;
    let senderAddress = '';

    const instructions = tx.transaction.message.instructions;

    // 1. Check primary instructions
    for (const inst of instructions) {
      if ('program' in inst && inst.program === 'system') {
        const parsed = (inst as any).parsed;
        if (parsed && parsed.type === 'transfer') {
          const { destination, source, lamports } = parsed.info;
          if (destination === expectedRecipient) {
            transferredAmountSol += lamports / 1e9;
            senderAddress = source;
            foundTransfer = true;
          }
        }
      }
    }

    // 2. Check inner instructions (in case of program nesting)
    if (!foundTransfer && tx.meta?.innerInstructions) {
      for (const inner of tx.meta.innerInstructions) {
        for (const inst of inner.instructions) {
          if ('program' in inst && inst.program === 'system') {
            const parsed = (inst as any).parsed;
            if (parsed && parsed.type === 'transfer') {
              const { destination, source, lamports } = parsed.info;
              if (destination === expectedRecipient) {
                transferredAmountSol += lamports / 1e9;
                senderAddress = source;
                foundTransfer = true;
              }
            }
          }
        }
      }
    }

    if (!foundTransfer) {
      return {
        success: false,
        reason: `No system transfer to the campaign wallet (${expectedRecipient}) was found in this transaction.`
      };
    }

    // 3. Check for amount discrepancies
    const difference = Math.abs(transferredAmountSol - expectedAmountSol);
    if (difference > 0.0001) {
      return {
        success: false,
        reason: `Amount discrepancy detected. Requested verification for ${expectedAmountSol} SOL, but the transaction transferred ${transferredAmountSol} SOL.`
      };
    }

    return {
      success: true,
      senderAddress,
      transferredAmountSol
    };
  } catch (error: any) {
    console.error('Error verifying Solana transaction:', error);
    return {
      success: false,
      reason: `Verification failed due to an RPC error: ${error.message || error}`
    };
  }
};
