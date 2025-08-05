import mongoose, { Document, Schema } from 'mongoose';

export interface IQuery extends Document {
  resident: mongoose.Types.ObjectId;
  room: mongoose.Types.ObjectId;
  title: string;
  description: string;
  images: string[];
  status: 'Pending' | 'In Progress' | 'Resolved';
  priority: 'Low' | 'Medium' | 'High';
  createdAt: Date;
  updatedAt: Date;
}

const QuerySchema: Schema<IQuery> = new Schema(
  {
    resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    images: [{ type: String }],
    status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  },
  { timestamps: true }
);

export default mongoose.models.Query || mongoose.model<IQuery>('Query', QuerySchema);