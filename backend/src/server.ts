import dotenv from 'dotenv';
// Load environment variables immediately before any other imports
dotenv.config();

import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db';
import campaignRouter from './routes/campaigns';
import donationRouter from './routes/donations';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all routes (to allow connection from Vite frontend at http://localhost:5173)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Diagnostic status route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// Mount Routes
app.use('/api/campaigns', campaignRouter);
app.use('/api/donations', donationRouter);

// Initialize DB and listen
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running in development mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();
