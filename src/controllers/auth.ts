import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user';
import AppError from '../utils/error';
import generateToken from '../utils/generateToken';



// Admin and resident login
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
console.log(user)
    if (!user) {  // || !(await bcrypt.compare(password, user.password)) this is when we are using bcrypt 
      return next(new AppError('Invalid credentials', 401));
    }

    const token = generateToken(user._id);

    // Remove password from output
    user.password = undefined;

    res.status(200).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Only for admin to register residents
export const registerResident = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Check if requester is admin
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to register users', 403));
    }

    const { name, email, contactNumber, room } = req.body;

    // Validate required fields
    if (!name || !email || !contactNumber) {
      return next(new AppError('Please provide name, email and contact number', 400));
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new AppError('User already exists', 400));
    }

    // Create user with contact number as password
    const user = await User.create({
      name,
      email,
      password: contactNumber, // Using contact number as initial password
      contactNumber,
      role: 'resident',
      room,
    });

    // Generate token for immediate login if needed
    const token = generateToken(user._id);

    // Remove password from output
    user.password = undefined;

    res.status(201).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Get current user
export const getMe = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};