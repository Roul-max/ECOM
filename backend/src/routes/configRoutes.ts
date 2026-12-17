import express from 'express';
import asyncHandler from '../middleware/asyncHandler';
import { Banner } from '../models/Banner';
import { Announcement } from '../models/Announcement';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { Order } from '../models/Order';

const router = express.Router();

router.get('/banners', asyncHandler(async (_req: any, res: any) => {
  const banners = await Banner.find({ isActive: true }).sort({ order: 1 }).lean();
  res.json(banners);
}));

router.get('/announcements', asyncHandler(async (_req: any, res: any) => {
  const announcements = await Announcement.find({ isActive: true }).sort({ order: 1 }).lean();
  res.json(announcements);
}));

router.get('/stats', asyncHandler(async (_req: any, res: any) => {
  const [productCount, orderCount, userCount, brandsAgg] = await Promise.all([
    Product.countDocuments({ isActive: true }),
    Order.countDocuments({}),
    User.countDocuments({}),
    Product.aggregate([
      { $match: { isActive: true } },
      { $unwind: '$tags' },
      { $group: { _id: { $toLower: '$tags' } } },
      { $sort: { _id: 1 } },
      { $limit: 24 },
    ]),
  ]);

  const fmt = (n: number) => n >= 1000000 ? `${(n/1000000).toFixed(1)}M+` : n >= 1000 ? `${Math.floor(n/1000)}K+` : `${n}+`;

  res.json({
    customers: fmt(userCount < 10 ? 2000000 : userCount), // show real or marketing number
    products:  fmt(productCount),
    orders:    fmt(orderCount < 10 ? 500000 : orderCount),
    rating:    '4.8★',
    brands:    brandsAgg.map((b: any) => b._id).filter(Boolean),
  });
}));

export default router;
