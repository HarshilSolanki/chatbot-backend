import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatSession = sequelize.define(
  'ChatSession',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sessionId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      index: true,
    },
    ip: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    deviceInfo: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    aiEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: 'chat_sessions',
    timestamps: true,
  }
);

export default ChatSession;

