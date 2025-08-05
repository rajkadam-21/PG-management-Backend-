import mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  building: mongoose.Types.ObjectId;
  roomNumber: string;
  capacity: number;
  currentOccupants: mongoose.Types.ObjectId[];
  rent: number; 
  isAvailable: boolean;
  images: string[];
  amenities: string[];
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema: Schema<IRoom> = new Schema(
  {
    building: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
    roomNumber: { type: String, required: true },
    capacity: { type: Number, required: true },
    currentOccupants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    rent: { type: Number, required: true },
    isAvailable: { type: Boolean, default: true },
    images: [{ type: String }],
    amenities: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.Room || mongoose.model<IRoom>('Room', RoomSchema);