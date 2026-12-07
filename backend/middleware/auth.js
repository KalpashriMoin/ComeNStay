import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// protect: requires a valid "Authorization: Bearer <token>" header.
export async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// hostOnly: must run after protect.
export function hostOnly(req, res, next) {
  if (req.user.role !== 'host') {
    return res.status(403).json({ message: 'Only hosts can do this' });
  }
  next();
}
