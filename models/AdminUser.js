import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const AdminUser = sequelize.define(
  'AdminUser',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: 'admin',
    },
  },
  {
    tableName: 'admin_users',
    timestamps: true,
  }
);

export default AdminUser;

