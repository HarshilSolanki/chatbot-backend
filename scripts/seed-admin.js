import dotenv from 'dotenv';
import sequelize from '../config/database.js';
import AdminUser from '../models/AdminUser.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seedAdmin = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected');

    // Check if admin already exists
    const existingAdmin = await AdminUser.findOne({ where: { username: 'admin' } });
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash('admin123', 10);
    await AdminUser.create({
      username: 'admin',
      passwordHash,
      role: 'admin',
    });

    console.log('Admin user created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();

