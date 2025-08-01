import { Request, Response, NextFunction } from 'express';
import Tenant from '../models/tenant';
import Room from '../models/room';
import PG from '../models/pg';
import AppError from '../utils/error';

// @desc    Get all tenants
// @route   GET /api/tenants
// @access  Private (PG Owner, Admin)
export const getTenants = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let query;

    // PG owners can only see their tenants
    if (req.user.role === 'pg-owner') {
      query = Tenant.find({ pg: { $in: await getOwnerPGs(req.user.id) } });
    } else {
      query = Tenant.find();
    }

    const tenants = await query.populate('user pg room');

    res.status(200).json({
      success: true,
      count: tenants.length,
      data: tenants,
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to get all PGs owned by a user
const getOwnerPGs = async (ownerId: string) => {
  const pgs = await PG.find({ owner: ownerId });
  return pgs.map((pg) => pg._id);
};

// @desc    Get single tenant
// @route   GET /api/tenants/:id
// @access  Private (Tenant, PG Owner, Admin)
export const getTenant = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const tenant = await Tenant.findById(req.params.id).populate('user pg room');

    if (!tenant) {
      return next(new AppError('Tenant not found', 404));
    }

    // Check if user is authorized
    if (
      req.user.role !== 'admin' &&
      req.user.id !== tenant.user._id.toString() &&
      !(await isPGOwner(req.user.id, tenant.pg._id.toString()))
    ) {
      return next(new AppError('Not authorized to access this tenant', 401));
    }

    res.status(200).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to check if user is PG owner
const isPGOwner = async (userId: string, pgId: string) => {
  const pg = await PG.findOne({ _id: pgId, owner: userId });
  return !!pg;
};

// @desc    Create tenant
// @route   POST /api/tenants
// @access  Private (PG Owner)
export const createTenant = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Check if room exists and belongs to the user's PG
    const room = await Room.findOne({
      _id: req.body.room,
      pg: { $in: await getOwnerPGs(req.user.id) },
    });

    if (!room) {
      return next(new AppError('Not authorized to add tenant to this room', 401));
    }

    // Check if room has available space
    if (room.currentOccupancy >= room.maxOccupancy) {
      return next(new AppError('Room is already full', 400));
    }

    // Create tenant
    const tenant = await Tenant.create(req.body);

    // Update room occupancy
    room.currentOccupancy += 1;
    if (room.currentOccupancy >= room.maxOccupancy) {
      room.isAvailable = false;
    }
    await room.save();

    res.status(201).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update tenant
// @route   PUT /api/tenants/:id
// @access  Private (PG Owner, Admin)
export const updateTenant = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let tenant = await Tenant.findById(req.params.id);

    if (!tenant) {
      return next(new AppError('Tenant not found', 404));
    }

    // Check if user is authorized (PG owner or admin)
    if (
      req.user.role !== 'admin' &&
      !(await isPGOwner(req.user.id, tenant.pg.toString()))
    ) {
      return next(new AppError('Not authorized to update this tenant', 401));
    }

    tenant = await Tenant.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete tenant
// @route   DELETE /api/tenants/:id
// @access  Private (PG Owner, Admin)
export const deleteTenant = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (!tenant) {
      return next(new AppError('Tenant not found', 404));
    }

    // Check if user is authorized (PG owner or admin)
    if (
      req.user.role !== 'admin' &&
      !(await isPGOwner(req.user.id, tenant.pg.toString()))
    ) {
      return next(new AppError('Not authorized to delete this tenant', 401));
    }

    // Update room occupancy
    const room = await Room.findById(tenant.room);
    if (room) {
      room.currentOccupancy -= 1;
      if (room.currentOccupancy < room.maxOccupancy) {
        room.isAvailable = true;
      }
      await room.save();
    }

    await Tenant.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};