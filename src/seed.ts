import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/user';
import connectDB from './config/db';

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@pgms.com' });

    if (adminExists) {
      console.log('Admin user already exists');
      process.exit();
    }

    // Create admin user
    const admin = await User.create({
      name: 'Raj',
      email: 'raj@gmail.com',
      password: 'Raj@2005',
      role: 'admin',
    });

    console.log('Admin user created:', admin);
    process.exit();
  } catch (error) {
    console.error('Error seeding admin user:', error);
    process.exit(1);
  }
};

seedAdmin();