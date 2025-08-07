import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user';
import AppError from '../utils/error';
import generateToken from '../utils/generateToken';


export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
console.log(user)
    if (!user) {  // || !(await bcrypt.compare(password, user.password)) this is when we are using bcrypt 
      return next(new AppError('Invalid credentials', 401));
    }

    const token = generateToken(user._id);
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

export const registerResident = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to register users', 403));
    }

    const { name, email, contactNumber, room } = req.body;

    if (!name || !email || !contactNumber) {
      return next(new AppError('Please provide name, email and contact number', 400));
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new AppError('User already exists', 400));
    }

    const user = await User.create({
      name,
      email,
      password: contactNumber, // Using contact number as initial password
      contactNumber,
      role: 'resident',
      room,
    });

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

export const changePassword = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const { currentPassword, newPassword } = req.body;


    if (!currentPassword || !newPassword) {
      return next(new AppError('Please provide current and new password', 400));
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    if (!(await user.matchPassword(currentPassword))) {
      return next(new AppError('Current password is incorrect', 401));
    }

    user.password = newPassword;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};