import { Request, Response, NextFunction } from 'express';
import User from '../models/user';
import AppError from '../utils/error';

export const getUsers = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Only admin can get all users
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to access users', 403));
    }

    const users = await User.find().select('-password');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

export const getUser = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Users can only access their own profile unless admin
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return next(new AppError('Not authorized to access this user', 403));
    }

    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return next(new AppError('Not authorized to update this user', 403));
    }

    if (req.user.role !== 'admin' && req.body.role) {
      return next(new AppError('Not authorized to change roles', 403));
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete users', 403));
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const passwordChange = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) =>{
try {
  
} catch (error) {
  
}
}