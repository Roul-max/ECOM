import { Request, Response } from 'express';
import asyncHandler from '../middleware/asyncHandler';
import { User } from '../models/User';
import generateToken from '../utils/generateToken';
import jwt from 'jsonwebtoken';

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  const user = await User.findOne({ email }).select('+password');

  if (user && (await user.matchPassword(password))) {
    const { accessToken } = generateToken(res, user._id.toString());

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      accessToken,
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body as { name: string; email: string; password: string };

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({ name, email, password });

  if (user) {
    const { accessToken } = generateToken(res, user._id.toString());

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken,
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Logout user / clear cookies
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req: Request, res: Response) => {
  res.cookie('jwt', '', { httpOnly: true, expires: new Date(0) });
  res.cookie('refresh_token', '', { httpOnly: true, expires: new Date(0) });
  res.status(200).json({ message: 'Logged out successfully' });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies.refresh_token || (req.body as { refreshToken?: string }).refreshToken;

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no refresh token');
  }

  try {
    const refreshSecret = process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_123';
    const decoded = jwt.verify(token, refreshSecret) as { userId: string };
    const { accessToken, refreshToken: newRefreshToken } = generateToken(res, decoded.userId);
    res.status(200).json({ message: 'Token refreshed', accessToken, refreshToken: newRefreshToken });
  } catch {
    res.status(401);
    throw new Error('Not authorized, token failed');
  }
});

export { loginUser, registerUser, logoutUser, refreshToken };