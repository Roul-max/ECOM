import express from 'express';
import {
  addOrderItems,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
  getOrders,
  cancelOrder
} from '../controllers/orderController';
import { protect, admin } from '../middleware/authMiddleware';
import validate from '../middleware/validate';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/schemas';

const router = express.Router();

router.route('/')
  .post(protect, validate(createOrderSchema), addOrderItems)
  .get(protect, admin, getOrders);

router.route('/myorders')
  .get(protect, getMyOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/status')
  .put(protect, admin, validate(updateOrderStatusSchema), updateOrderStatus);

router.route('/:id/cancel')
  .put(protect, cancelOrder);

export default router;