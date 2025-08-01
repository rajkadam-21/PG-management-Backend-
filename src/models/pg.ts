import mongoose, { Document, Schema } from 'mongoose';

export interface IPG extends Document {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  owner: mongoose.Types.ObjectId;
  contactNumber: string;
  amenities: string[];
  rules: string[];
  images: string[];
  createdAt: Date;
}

const pgSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a PG name'],
    },
    address: {
      type: String,
      required: [true, 'Please add an address'],
    },
    city: {
      type: String,
      required: [true, 'Please add a city'],
    },
    state: {
      type: String,
      required: [true, 'Please add a state'],
    },
    pincode: {
      type: String,
      required: [true, 'Please add a pincode'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    contactNumber: {
      type: String,
      required: [true, 'Please add a contact number'],
    },
    amenities: {
      type: [String],
      required: [true, 'Please add amenities'],
    },
    rules: {
      type: [String],
      required: [true, 'Please add rules'],
    },
    images: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IPG>('PG', pgSchema);