import { Request, Response, NextFunction } from 'express';
import Maintenance from '../models/maintenance';
import AppError from '../utils/error';
import Tenant from '../models/tenant';
import PG from '../models/pg';

// @desc    Get all maintenance requests
// @route   GET /api/maintenance
// @access  Private (PG Owner, Admin)
export const getMaintenanceRequests = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let query;

    // PG owners can only see their PG's requests
    if (req.user.role === 'pg-owner') {
      query = Maintenance.find({ pg: { $in: await getOwnerPGs(req.user.id) } });
    } else if (req.user.role === 'tenant') {
      query = Maintenance.find({ tenant: req.user.id });
    } else {
      query = Maintenance.find();
    }

    const requests = await query
      .populate('tenant', 'name')
      .populate('pg', 'name')
      .populate('room', 'roomNumber')
      .populate('assignedTo', 'name');

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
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

// @desc    Get single maintenance request
// @route   GET /api/maintenance/:id
// @access  Private (Tenant, PG Owner, Admin)
export const getMaintenanceRequest = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const request = await Maintenance.findById(req.params.id)
      .populate('tenant', 'name')
      .populate('pg', 'name')
      .populate('room', 'roomNumber')
      .populate('assignedTo', 'name');

    if (!request) {
      return next(new AppError('Maintenance request not found', 404));
    }

    // Check if user is authorized
    if (
      req.user.role !== 'admin' &&
      req.user.id !== request.tenant._id.toString() &&
      !(await isPGOwner(req.user.id, request.pg._id.toString()))
    ) {
      return next(
        new AppError('Not authorized to access this maintenance request', 401)
      );
    }

    res.status(200).json({
      success: true,
      data: request,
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

// @desc    Create maintenance request
// @route   POST /api/maintenance
// @access  Private (Tenant)
export const createMaintenanceRequest = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // Check if user is a tenant
    if (req.user.role !== 'tenant') {
      return next(
        new AppError('Only tenants can create maintenance requests', 401)
      );
    }

    // Check if tenant exists
    const tenant = await Tenant.findOne({ user: req.user.id });
    if (!tenant) {
      return next(new AppError('Tenant not found', 404));
    }

    // Add tenant, pg and room to request
    req.body.tenant = tenant._id;
    req.body.pg = tenant.pg;
    req.body.room = tenant.room;

    const request = await Maintenance.create(req.body);

    res.status(201).json({
      success: true,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update maintenance request
// @route   PUT /api/maintenance/:id
// @access  Private (PG Owner, Admin)
export const updateMaintenanceRequest = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let request = await Maintenance.findById(req.params.id);

    if (!request) {
      return next(new AppError('Maintenance request not found', 404));
    }

    // Check if user is authorized (PG owner or admin)
    if (
      req.user.role !== 'admin' &&
      !(await isPGOwner(req.user.id, request.pg.toString()))
    ) {
      return next(
        new AppError('Not authorized to update this maintenance request', 401)
      );
    }

    // If status is being updated to completed, set completedAt
    if (req.body.status === 'completed' && !request.completedAt) {
      req.body.completedAt = Date.now();
    }

    request = await Maintenance.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete maintenance request
// @route   DELETE /api/maintenance/:id
// @access  Private (PG Owner, Admin)
export const deleteMaintenanceRequest = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const request = await Maintenance.findById(req.params.id);

    if (!request) {
      return next(new AppError('Maintenance request not found', 404));
    }

    // Check if user is authorized (PG owner or admin)
    if (
      req.user.role !== 'admin' &&
      !(await isPGOwner(req.user.id, request.pg.toString()))
    ) {
      return next(
        new AppError('Not authorized to delete this maintenance request', 401)
      );
    }

    await Maintenance.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};