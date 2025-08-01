import mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  pg: mongoose.Types.ObjectId;
  roomNumber: string;
  sharingType: number; // 1, 2, 3, 4 sharing etc.
  currentOccupancy: number;
  maxOccupancy: number;
  rent: number;
  amenities: string[];
  isAvailable: boolean;
}

const roomSchema: Schema = new Schema(
  {
    pg: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PG',
      required: true,
    },
    roomNumber: {
      type: String,
      required: [true, 'Please add a room number'],
    },
    sharingType: {
      type: Number,
      required: [true, 'Please add sharing type'],
    },
    currentOccupancy: {
      type: Number,
      default: 0,
    },
    maxOccupancy: {
      type: Number,
      required: [true, 'Please add max occupancy'],
    },
    rent: {
      type: Number,
      required: [true, 'Please add rent amount'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IRoom>('Room', roomSchema);