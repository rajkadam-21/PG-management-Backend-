import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import errorHandler from './middleware/error';

// Routes
import authRoutes from './routes/auth';
import buildingRoutes from './routes/building';
import roomRoutes from './routes/room';
import userRoutes from './routes/user';
import queryRoutes from './routes/query';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to database
mongoose.connect(process.env.MONGO_URI as string)
  .then(() => console.log('Database connected'))
  .catch(err => console.error('Database connection error:', err));

// Middleware
app.use(cors());
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/users', userRoutes);
app.use('/api/queries', queryRoutes);
// Error handler middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});