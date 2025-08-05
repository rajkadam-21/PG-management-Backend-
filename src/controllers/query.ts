import { Request, Response, NextFunction } from 'express';
import Query from '../models/query';
import User from '../models/user';
import AppError from '../utils/error';
import upload from '../middleware/upload';

export const createQuery = async (
  req: Request & { user?: any; files?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Only residents can create queries
    if (req.user.role !== 'resident') {
      return next(new AppError('Only residents can create queries', 403));
    }
    
   const existingQuery = await Query.findOne(req.body._id)

    if(existingQuery){
      return next(new AppError("This query is already exists", 400));
    }

    const { title, description, priority } = req.body;
    
   
    const user = await User.findById(req.user.id).populate('room');
    if (!user || !user.room) {
      return next(new AppError('Resident not assigned to any room', 400));
    }

    
    const query = await Query.create({
      resident: req.user.id,
      room: user.room._id,
      title,
      description,
      priority,
      images: req.files?.map((file: Express.Multer.File) => `/uploads/${file.filename}`) || [],
    });

    res.status(201).json({
      success: true,
      data: query,
    });
  } catch (error) {
    next(error);
  }
};

export const getQueries = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let filter: any = {};
    const { status, priority, resident, room, sort } = req.query;

    // Residents can only see their own queries
    if (req.user.role === 'resident') {
      filter.resident = req.user.id;
    }

    // Admin can filter by various criteria
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (resident) filter.resident = resident;
    if (room) filter.room = room;

    // Build query
    let query = Query.find(filter)
      .populate('resident', 'name email contactNumber')
      .populate('room', 'roomNumber building');

    // Sorting
    if (sort === 'newest') {
      query = query.sort('-createdAt');
    } else if (sort === 'oldest') {
      query = query.sort('createdAt');
    } else if (sort === 'priority') {
      query = query.sort('-priority');
    }

    const queries = await query;

    res.status(200).json({
      success: true,
      count: queries.length,
      data: queries,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuery = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const query = await Query.findById(req.params.id)
      .populate('resident', 'name email contactNumber')
      .populate('room', 'roomNumber building');

    if (!query) {
      return next(new AppError('Query not found', 404));
    }

    // Residents can only access their own queries
    if (req.user.role === 'resident' && query.resident._id.toString() !== req.user.id) {
      return next(new AppError('Not authorized to access this query', 403));
    }

    res.status(200).json({
      success: true,
      data: query,
    });
  } catch (error) {
    next(error);
  }
};

export const updateQueryStatus = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Only admin can update query status
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update query status', 403));
    }

    const { status } = req.body;

    const query = await Query.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('resident', 'name email contactNumber')
      .populate('room', 'roomNumber building');

    if (!query) {
      return next(new AppError('Query not found', 404));
    }

    res.status(200).json({
      success: true,
      data: query,
    });
  } catch (error) {
    next(error);
  }
};

export const addQueryImages = async (
  req: Request & { user?: any; files?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const query = await Query.findById(req.params.id);

    if (!query) {
      return next(new AppError('Query not found', 404));
    }

    // Only resident who created the query can add images
    if (query.resident.toString() !== req.user.id) {
      return next(new AppError('Not authorized to add images to this query', 403));
    }

    if (!req.files || req.files.length === 0) {
      return next(new AppError('Please upload at least one image', 400));
    }

    const newImages = req.files.map((file: Express.Multer.File) => `/uploads/${file.filename}`);
    query.images = [...query.images, ...newImages];
    await query.save();

    res.status(200).json({
      success: true,
      data: query,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuery = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const query = await Query.findById(req.params.id);

    if (!query) {
      return next(new AppError('Query not found', 404));
    }

    // Only admin or resident who created the query can delete it
    if (req.user.role !== 'admin' && query.resident.toString() !== req.user.id) {
      return next(new AppError('Not authorized to delete this query', 403));
    }

    await query.remove();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};