import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductReviews,
  createProductReview,
  getSimilarProducts,
} from '../controllers/productController';
import { protect, admin } from '../middleware/authMiddleware';
import validate from '../middleware/validate';
import { reviewSchema } from '../validators/schemas';
import { Category } from '../models/Category';
import asyncHandler from '../middleware/asyncHandler';

const router = express.Router();

router.get('/categories', asyncHandler(async (req: any, res: any) => {
  const categories = await Category.find({ isActive: true }).select('name slug image description').lean();
  res.json(categories);
}));

router.route('/')
    .get(getProducts)
    .post(protect, admin, createProduct);

router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', protect, validate(reviewSchema), createProductReview);
router.get('/:id/similar', getSimilarProducts);

router.route('/:id')
    .get(getProductById)
    .put(protect, admin, updateProduct)
    .delete(protect, admin, deleteProduct);

export default router;