import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import errorHandler from './middleware/error';
import router from './routes/auth';
import pgRoutes from './routes/pg';
import roomRoutes from './routes/room';
import tenantRoutes from './routes/tenant';
import maintenanceRoutes from './routes/maintenance';
import paymentRoutes from './routes/payment';
import path from 'path';
import notificationRoutes from './routes/notification';

dotenv.config();

connectDB();
const app = express();
const PORT = process.env.PORT || 5000;


// Middleware
app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));
// Basic route
app.get('/', (req, res) => {
  res.send('PG Management System API');
});


//mounting routes 
app.use('/api/auth', router);
app.use('/api/pgs', pgRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);




app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});