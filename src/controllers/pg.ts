import { Request, Response, NextFunction } from 'express';
import PG from '../models/pg';
import Room from '../models/room';
import AppError from '../utils/error';

// @desc    Get all PGs
// @route   GET /api/pgs
// @access  Public
export const getPGs = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const pgs = await PG.find().populate('owner', 'name email');

    res.status(200).json({
      success: true,
      count: pgs.length,
      data: pgs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single PG
// @route   GET /api/pgs/:id
// @access  Public
export const getPG = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const pg = await PG.findById(req.params.id).populate('owner', 'name email');

    if (!pg) {
      return next(new AppError('PG not found', 404));
    }

    res.status(200).json({
      success: true,
      data: pg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create PG
// @route   POST /api/pgs
// @access  Private (PG Owner)
export const createPG = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Add user to req.body
    req.body.owner = req.user.id;

    const pg = await PG.create(req.body);

    res.status(201).json({
      success: true,
      data: pg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update PG
// @route   PUT /api/pgs/:id
// @access  Private (PG Owner)
export const updatePG = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let pg = await PG.findById(req.params.id);

    if (!pg) {
      return next(new AppError('PG not found', 404));
    }

    // Make sure user is PG owner
    if (pg.owner.toString() !== req.user.id) {
      return next(new AppError('Not authorized to update this PG', 401));
    }

    pg = await PG.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: pg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete PG
// @route   DELETE /api/pgs/:id
// @access  Private (PG Owner)
export const deletePG = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const pg = await PG.findById(req.params.id);

    if (!pg) {
      return next(new AppError('PG not found', 404));
    }

    // Make sure user is PG owner
    if (pg.owner.toString() !== req.user.id) {
      return next(new AppError('Not authorized to delete this PG', 401));
    }

    await PG.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get rooms for a PG
// @route   GET /api/pgs/:id/rooms
// @access  Public
export const getPGRooms = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const rooms = await Room.find({ pg: req.params.id });

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};