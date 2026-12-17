import express from 'express';
import rateLimit from 'express-rate-limit';
import { loginUser, registerUser, logoutUser, refreshToken } from '../controllers/authController';
import validate from '../middleware/validate';
import { loginSchema, registerSchema } from '../validators/schemas';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many attempts, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, validate(registerSchema), registerUser);
router.post('/login', authLimiter, validate(loginSchema), loginUser);
router.post('/logout', logoutUser);
router.post('/refresh', refreshToken);

export default router;