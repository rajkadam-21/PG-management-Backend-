import mongoose, { Document, Schema } from 'mongoose';

export interface ITenant extends Document {
  user: mongoose.Types.ObjectId;
  pg: mongoose.Types.ObjectId;
  room: mongoose.Types.ObjectId;
  admissionDate: Date;
  rentAmount: number;
  depositAmount: number;
  contractMonths: number;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  documents: string[];
  status: 'active' | 'inactive' | 'terminated';
}

const tenantSchema: Schema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
    admissionDate: {
      type: Date,
      default: Date.now,
    },
    rentAmount: {
      type: Number,
      required: true,
    },
    depositAmount: {
      type: Number,
      required: true,
    },
    contractMonths: {
      type: Number,
      required: true,
    },
    emergencyContact: {
      name: {
        type: String,
        required: true,
      },
      relation: {
        type: String,
        required: true,
      },
      phone: {
        type: String,
        required: true,
      },
    },
    documents: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'terminated'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<ITenant>('Tenant', tenantSchema);