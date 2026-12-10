import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import { getAuthCookieOptions, sendAuthResponse } from '../utils/jwt.js';

export async function getSetupStatus(_req, res) {
  const count = await User.countDocuments();
  res.json({
    success: true,
    hasUsers: count > 0,
    allowPublicRegister: env.allowPublicRegister,
  });
}

export async function register(req, res) {
  const { name, email, password } = req.body;

  const existingCount = await User.countDocuments();
  if (existingCount > 0 && !env.allowPublicRegister) {
    throw new AppError('Registration is closed. Please sign in with your admin account.', 403);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: existingCount === 0 ? 'admin' : 'user',
  });

  sendAuthResponse(res, user, 201);
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  sendAuthResponse(res, user, 200);
}

export function logout(_req, res) {
  res.clearCookie('token', {
    ...getAuthCookieOptions(),
    maxAge: undefined,
  });

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}

export function getMe(req, res) {
  res.json({
    success: true,
    user: req.user.toJSON(),
  });
}
