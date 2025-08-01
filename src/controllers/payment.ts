import { Request, Response, NextFunction } from 'express';
import Payment from '../models/payment';
import Tenant from '../models/tenant';
import PG from '../models/pg';
import AppError from '../utils/error';

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private (PG Owner, Admin)
export const getPayments = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let query;

    // PG owners can only see their PG's payments
    if (req.user.role === 'pg-owner') {
      query = Payment.find({ pg: { $in: await getOwnerPGs(req.user.id) } });
    } else if (req.user.role === 'tenant') {
      const tenant = await Tenant.findOne({ user: req.user.id });
      if (!tenant) {
        return next(new AppError('Tenant not found', 404));
      }
      query = Payment.find({ tenant: tenant._id });
    } else {
      query = Payment.find();
    }

    const payments = await query
      .populate('tenant', 'name')
      .populate('pg', 'name')
      .populate('room', 'roomNumber');

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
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

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private (Tenant, PG Owner, Admin)
export const getPayment = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('tenant', 'name')
      .populate('pg', 'name')
      .populate('room', 'roomNumber');

    if (!payment) {
      return next(new AppError('Payment not found', 404));
    }

    // Check if user is authorized
    if (
      req.user.role !== 'admin' &&
      req.user.id !== payment.tenant._id.toString() &&
      !(await isPGOwner(req.user.id, payment.pg._id.toString()))
    ) {
      return next(new AppError('Not authorized to access this payment', 401));
    }

    res.status(200).json({
      success: true,
      data: payment,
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

// @desc    Create payment
// @route   POST /api/payments
// @access  Private (Tenant, PG Owner, Admin)
export const createPayment = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    // For tenants, automatically set tenant, pg and room
    if (req.user.role === 'tenant') {
      const tenant = await Tenant.findOne({ user: req.user.id });
      if (!tenant) {
        return next(new AppError('Tenant not found', 404));
      }
      req.body.tenant = tenant._id;
      req.body.pg = tenant.pg;
      req.body.room = tenant.room;
    }

    // For PG owners, verify the tenant belongs to their PG
    if (req.user.role === 'pg-owner' && req.body.tenant) {
      const tenant = await Tenant.findOne({
        _id: req.body.tenant,
        pg: { $in: await getOwnerPGs(req.user.id) },
      });
      if (!tenant) {
        return next(new AppError('Not authorized to create payment for this tenant', 401));
      }
    }

    const payment = await Payment.create(req.body);

    res.status(201).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update payment
// @route   PUT /api/payments/:id
// @access  Private (PG Owner, Admin)
export const updatePayment = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return next(new AppError('Payment not found', 404));
    }

    // Check if user is authorized (PG owner or admin)
    if (
      req.user.role !== 'admin' &&
      !(await isPGOwner(req.user.id, payment.pg.toString()))
    ) {
      return next(new AppError('Not authorized to update this payment', 401));
    }

    payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private (PG Owner, Admin)
export const deletePayment = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return next(new AppError('Payment not found', 404));
    }

    // Check if user is authorized (PG owner or admin)
    if (
      req.user.role !== 'admin' &&
      !(await isPGOwner(req.user.id, payment.pg.toString()))
    ) {
      return next(new AppError('Not authorized to delete this payment', 401));
    }

    await Payment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};