import mongoose, { Schema, Document } from 'mongoose';

export interface IBanner extends Document {
  tag: string;
  title: string;
  subtitle: string;
  cta: string;
  ctaLink: string;
  image: string;
  accent: string;
  badge: string;
  countdown: boolean;
  isActive: boolean;
  order: number;
}

const BannerSchema: Schema = new Schema({
  tag:       { type: String, required: true },
  title:     { type: String, required: true },
  subtitle:  { type: String, required: true },
  cta:       { type: String, required: true },
  ctaLink:   { type: String, required: true },
  image:     { type: String, required: true },
  accent:    { type: String, default: '#7c3aed' },
  badge:     { type: String, default: '' },
  countdown: { type: Boolean, default: false },
  isActive:  { type: Boolean, default: true },
  order:     { type: Number, default: 0 },
}, { timestamps: true });

export const Banner = mongoose.model<IBanner>('Banner', BannerSchema);
