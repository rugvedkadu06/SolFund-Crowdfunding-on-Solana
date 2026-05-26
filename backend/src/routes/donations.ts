import { Router, Request, Response } from 'express';
import Campaign from '../models/Campaign';
import Donation from '../models/Donation';
import { verifyTransaction } from '../services/solana';

const router = Router();

// Submit and verify a donation
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { signature, campaignId, amount, message } = req.body;

    if (!signature || !campaignId || !amount) {
      return res.status(400).json({ error: 'Signature, campaignId, and amount are required.' });
    }

    const donationAmount = Number(amount);
    if (isNaN(donationAmount) || donationAmount <= 0) {
      return res.status(400).json({ error: 'Donation amount must be a positive number.' });
    }

    // 1. Check if signature has already been processed to prevent double-spend exploit
    const existingDonation = await Donation.findOne({ signature });
    if (existingDonation) {
      return res.status(409).json({ error: 'This transaction signature has already been verified.' });
    }

    // 2. Fetch the target campaign
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign does not exist.' });
    }

    if (campaign.status !== 'active') {
      return res.status(400).json({ error: 'This campaign is no longer active.' });
    }

    // 3. Cryptographically verify the transaction on the Solana Devnet
    const verification = await verifyTransaction(signature, campaign.walletAddress, donationAmount);
    if (!verification.success) {
      return res.status(400).json({ error: verification.reason });
    }

    // 4. Save donation log
    const donation = new Donation({
      campaignId,
      donorAddress: verification.senderAddress || req.body.donorAddress || 'Anonymous',
      amount: donationAmount,
      signature,
      message
    });
    await donation.save();

    // 5. Update Campaign Raised State
    campaign.raised += donationAmount;
    // Check if goal was met to auto-complete
    if (campaign.raised >= campaign.goal) {
      campaign.status = 'completed';
    }
    await campaign.save();

    return res.status(200).json({
      success: true,
      donation,
      campaign
    });
  } catch (error: any) {
    console.error('Error verifying donation:', error);
    return res.status(500).json({ error: 'An unexpected error occurred during donation verification.' });
  }
});

// Retrieve donation history and comments for a campaign
router.get('/campaign/:campaignId', async (req: Request, res: Response) => {
  try {
    const { campaignId } = req.params;
    const donations = await Donation.find({ campaignId }).sort({ timestamp: -1 });
    return res.status(200).json(donations);
  } catch (error: any) {
    console.error('Error fetching donations:', error);
    return res.status(500).json({ error: 'Failed to retrieve donation history.' });
  }
});

export default router;
