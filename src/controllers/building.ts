import { Request, Response, NextFunction } from 'express';
import Building from '../models/buildings';
import AppError from '../utils/error';

export const createBuilding = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Only admin can create buildings
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to create buildings', 403));
    }
 const existingBuilding = await Building.findOne(req.body._id)

    if(existingBuilding){
      return next(new AppError("Building is already exists", 400));
    }
    const building = await Building.create(req.body);

    res.status(201).json({
      success: true,
      data: building,
    });
  } catch (error) {
    next(error);
  }
};

export const getBuildings = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const buildings = await Building.find();

    res.status(200).json({
      success: true,
      count: buildings.length,
      data: buildings,
    });
  } catch (error) {
    next(error);
  }
};

export const getBuilding = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const building = await Building.findById(req.params.id);

    if (!building) {
      return next(new AppError('Building not found', 404));
    }

    res.status(200).json({
      success: true,
      data: building,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBuilding = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Only admin can update buildings
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update buildings', 403));
    }

    const building = await Building.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!building) {
      return next(new AppError('Building not found', 404));
    }

    res.status(200).json({
      success: true,
      data: building,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBuilding = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Only admin can delete buildings
    if (req.user.role !== 'admin') {
      return next(new AppError('Not authorized to delete buildings', 403));
    }

    const building = await Building.findByIdAndDelete(req.params.id);

    if (!building) {
      return next(new AppError('Building not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};