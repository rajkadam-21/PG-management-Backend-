import { Request, Response, NextFunction } from 'express';
import Room from '../models/room';
import Building from '../models/buildings';
import AppError from '../utils/error';
import User from '../models/user';

export const createRoom = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
   
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to create rooms', 403));
    }

    const existingRoom = await Room.findOne(req.body._id)

    if(existingRoom){
      return next(new AppError("Room already exists", 400));
    }

    const building = await Building.findById(req.body.building);
    if (!building) {
      return next(new AppError('Building not found', 404));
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

export const getRooms = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {

    let filter = {};
    if (req.query.building) {
      filter = { building: req.query.building };
    }

    const rooms = await Room.find(filter).populate('building', 'name');

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoom = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const room = await Room.findById(req.params.id).populate('building', 'name');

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

export const updateRoom = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
   
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update rooms', 403));
    }

    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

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

export const deleteRoom = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
  
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete rooms', 403));
    }

    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return next(new AppError('Room not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const assignResident = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
   
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to assign residents', 403));
    }

    const { userId } = req.body;

    const room = await Room.findById(req.params.id);
    if (!room) {
      return next(new AppError('Room not found', 404));
    }

    
    if (room.currentOccupants.length >= room.capacity) {
      return next(new AppError('Room is at full capacity', 400));
    }

   
    const user = await User.findById(userId);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    if (user.room) {
      return next(new AppError('User is already assigned to a room', 400));
    }

    room.currentOccupants.push(userId);
    room.isAvailable = room.currentOccupants.length < room.capacity;
    await room.save();


    user.room = room._id;
    await user.save();

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    next(error);
  }
};