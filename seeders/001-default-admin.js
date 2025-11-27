import bcrypt from 'bcryptjs';
import AdminUser from '../models/AdminUser.js';

export const up = async () => {
  const passwordHash = await bcrypt.hash('admin123', 10);
  await AdminUser.create({
    username: 'admin',
    passwordHash,
    role: 'admin',
  });
};

export const down = async () => {
  await AdminUser.destroy({ where: { username: 'admin' } });
};

