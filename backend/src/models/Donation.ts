import mongoose, { Schema, Document } from 'mongoose';

export interface IDonation extends Document {
  campaignId: mongoose.Types.ObjectId;
  donorAddress: string;
  amount: number;       // In SOL
  signature: string;    // Solana Tx Hash (must be unique to prevent replay)
  message?: string;     // Support message / comment
  timestamp: Date;
}

const DonationSchema: Schema = new Schema({
  campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
  donorAddress: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.0001 },
  signature: { type: String, required: true, unique: true, trim: true },
  message: { type: String, required: false, trim: true },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model<IDonation>('Donation', DonationSchema);
