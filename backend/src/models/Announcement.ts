import mongoose, { Schema, Document } from 'mongoose';

export interface IAnnouncement extends Document {
  text: string;
  icon: string;
  isActive: boolean;
  order: number;
}

const AnnouncementSchema: Schema = new Schema({
  text:     { type: String, required: true },
  icon:     { type: String, default: 'Tag' },
  isActive: { type: Boolean, default: true },
  order:    { type: Number, default: 0 },
}, { timestamps: true });

export const Announcement = mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema);
