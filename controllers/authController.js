import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';
import logger from '../config/logger.js';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const admin = await AdminUser.findOne({ where: { username } });
    if (!admin) {
      logger.warn('Login attempt with invalid username', { username });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      logger.warn('Login attempt with invalid password', { username });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    logger.info('Admin login successful', { username });
    res.json({ token, user: { id: admin.id, username: admin.username, role: admin.role } });
  } catch (error) {
    logger.error('Error during login', { error: error.message });
    res.status(500).json({ error: 'Login failed' });
  }
};

