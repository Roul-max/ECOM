import jwt from "jsonwebtoken";
import { Response } from "express";

const generateToken = (res: Response, userId: string) => {
  const secret = process.env.JWT_SECRET || "dev_secret_123";
  const refreshSecret =
    process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_123";

  // Create Access Token (15 minutes)
  const accessToken = jwt.sign({ userId }, secret, {
    expiresIn: "15m",
  });

  // Create Refresh Token (7 days)
  const refreshToken = jwt.sign({ userId }, refreshSecret, {
    expiresIn: "7d",
  });

  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
  };

  res.cookie('jwt', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('refresh_token', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

  // Also return both tokens in body so frontend can use Bearer auth (needed for dev proxy)
  return { accessToken, refreshToken };
};

export default generateToken;
