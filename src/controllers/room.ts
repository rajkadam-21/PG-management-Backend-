import { Request, Response, NextFunction } from 'express';
import Room from '../models/room';
import PG from '../models/pg';
import AppError from '../utils/error';

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
export const getRooms = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const rooms = await Room.find().populate('pg', 'name address');

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
export const getRoom = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const room = await Room.findById(req.params.id).populate('pg', 'name address');

    if (!room) {
      return next(new AppError('Room not found', 404));
    }

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create room
// @route   POST /api/rooms
// @access  Private (PG Owner)
export const createRoom = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Check if PG exists and belongs to the user
    const pg = await PG.findOne({
      _id: req.body.pg,
      owner: req.user.id,
    });

    if (!pg) {
      return next(new AppError('Not authorized to add room to this PG', 401));
    }

    const room = await Room.create(req.body);

    res.status(201).json({
      success: true,
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private (PG Owner)
export const updateRoom = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let room = await Room.findById(req.params.id).populate('pg');

    if (!room) {
      return next(new AppError('Room not found', 404));
    }

    // Make sure user is PG owner
    if ((room.pg as any).owner.toString() !== req.user.id) {
      return next(new AppError('Not authorized to update this room', 401));
    }

    room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private (PG Owner)
export const deleteRoom = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const room = await Room.findById(req.params.id).populate('pg');

    if (!room) {
      return next(new AppError('Room not found', 404));
    }

    // Make sure user is PG owner
    if ((room.pg as any).owner.toString() !== req.user.id) {
      return next(new AppError('Not authorized to delete this room', 401));
    }

    await Room.findByIdAndDelete(room._id);

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};