import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import alertsRouter from './routes/alerts.js';
import epidemicStatsRouter from './routes/epidemic-stats.js';
import preventionRouter from './routes/prevention.js';
import statsRouter from './routes/stats.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/alerts', alertsRouter);
app.use('/api/stats', statsRouter);
app.use('/api/prevention', preventionRouter);
app.use('/api/epidemic-stats', epidemicStatsRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Fagaaru Dashboard API' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Dashboard API ready`);
});
