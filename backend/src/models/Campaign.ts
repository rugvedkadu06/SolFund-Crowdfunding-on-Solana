import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaign extends Document {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  goal: number;         // SOL goal
  raised: number;       // SOL raised
  walletAddress: string; // Target payout Solana wallet address
  creatorAddress: string; // The campaign creator's wallet address
  deadline: Date;
  status: 'active' | 'completed' | 'expired';
  createdAt: Date;
}

const CampaignSchema: Schema = new Schema({
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  goal: { type: Number, required: true, min: 0.0001 },
  raised: { type: Number, required: true, default: 0 },
  walletAddress: { type: String, required: true, trim: true },
  creatorAddress: { type: String, required: true, trim: true },
  deadline: { type: Date, required: true },
  status: { type: String, enum: ['active', 'completed', 'expired'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

// Update status dynamically if deadline is in the past
CampaignSchema.pre<ICampaign>('save', function (next) {
  if (this.deadline < new Date() && this.status === 'active') {
    this.status = this.raised >= this.goal ? 'completed' : 'expired';
  }
  next();
});

export default mongoose.model<ICampaign>('Campaign', CampaignSchema);
