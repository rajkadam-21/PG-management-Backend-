import mongoose, { Document, Schema } from 'mongoose';

export interface IPayment extends Document {
  tenant: mongoose.Types.ObjectId;
  pg: mongoose.Types.ObjectId;
  room: mongoose.Types.ObjectId;
  amount: number;
  paymentDate: Date;
  dueDate: Date;
  paymentMethod: 'cash' | 'card' | 'upi' | 'netbanking';
  transactionId?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  month: number;
  year: number;
  notes?: string;
}

const paymentSchema: Schema = new Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },
    pg: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PG',
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Please add an amount'],
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: [true, 'Please add a due date'],
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'upi', 'netbanking'],
      required: [true, 'Please add a payment method'],
    },
    transactionId: {
      type: String,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    month: {
      type: Number,
      required: [true, 'Please add a month'],
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: [true, 'Please add a year'],
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IPayment>('Payment', paymentSchema);