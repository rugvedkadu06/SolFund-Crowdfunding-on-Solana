import { Router, Request, Response } from 'express';
import Campaign from '../models/Campaign';

const router = Router();

// Create a new campaign
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, subtitle, description, image, goal, walletAddress, creatorAddress, deadline } = req.body;

    if (!title || !subtitle || !description || !image || !goal || !walletAddress || !creatorAddress || !deadline) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const campaignGoal = Number(goal);
    if (isNaN(campaignGoal) || campaignGoal <= 0) {
      return res.status(400).json({ error: 'Goal must be a positive number.' });
    }

    const campaignDeadline = new Date(deadline);
    if (isNaN(campaignDeadline.getTime()) || campaignDeadline <= new Date()) {
      return res.status(400).json({ error: 'Deadline must be a valid future date.' });
    }

    const newCampaign = new Campaign({
      title,
      subtitle,
      description,
      image,
      goal: campaignGoal,
      walletAddress,
      creatorAddress,
      deadline: campaignDeadline
    });

    await newCampaign.save();
    return res.status(201).json(newCampaign);
  } catch (error: any) {
    console.error('Error creating campaign:', error);
    return res.status(500).json({ error: 'Failed to create campaign. Please try again.' });
  }
});

// Get all campaigns with searching, sorting, and status filtering
router.get('/', async (req: Request, res: Response) => {
  try {
    const { search, status, sort } = req.query;
    const query: any = {};

    // 1. Filter by Search Query (Title or Subtitle)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { subtitle: { $regex: search, $options: 'i' } }
      ];
    }

    // 2. Filter by Status
    if (status && ['active', 'completed', 'expired'].includes(status as string)) {
      query.status = status;
    }

    // 3. Setup Sort Parameters
    let sortOption: any = { createdAt: -1 }; // Default: Newest first
    if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sort === 'goal_asc') {
      sortOption = { goal: 1 };
    } else if (sort === 'goal_desc') {
      sortOption = { goal: -1 };
    } else if (sort === 'progress') {
      // In MongoDB we can't easily sort by a computed field, so we can handle progress sorting in-memory or keep it simple.
      // Let's do a simple sort by raised amount instead
      sortOption = { raised: -1 };
    }

    const campaigns = await Campaign.find(query).sort(sortOption);

    // Pre-hook doesn't run automatically on find, so let's check deadline states in memory and update them in background if they expired
    const now = new Date();
    let updatedCampaigns = await Promise.all(
      campaigns.map(async (camp) => {
        if (camp.deadline < now && camp.status === 'active') {
          camp.status = camp.raised >= camp.goal ? 'completed' : 'expired';
          await camp.save();
        }
        return camp;
      })
    );

    return res.status(200).json(updatedCampaigns);
  } catch (error: any) {
    console.error('Error fetching campaigns:', error);
    return res.status(500).json({ error: 'Failed to fetch campaigns.' });
  }
});

// Get campaigns created by a specific wallet (dashboard stats)
router.get('/creator/:walletAddress', async (req: Request, res: Response) => {
  try {
    const { walletAddress } = req.params;
    const campaigns = await Campaign.find({ creatorAddress: walletAddress }).sort({ createdAt: -1 });
    return res.status(200).json(campaigns);
  } catch (error: any) {
    console.error('Error fetching creator campaigns:', error);
    return res.status(500).json({ error: 'Failed to fetch creator campaigns.' });
  }
});

// Get campaign by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found.' });
    }

    // Check expiry
    if (campaign.deadline < new Date() && campaign.status === 'active') {
      campaign.status = campaign.raised >= campaign.goal ? 'completed' : 'expired';
      await campaign.save();
    }

    return res.status(200).json(campaign);
  } catch (error: any) {
    console.error('Error fetching campaign detail:', error);
    return res.status(500).json({ error: 'Failed to fetch campaign details.' });
  }
});

export default router;
