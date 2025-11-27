import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import ChatSession from './ChatSession.js';

const Message = sequelize.define(
  'Message',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    chatSessionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: ChatSession,
        key: 'id',
      },
    },
    sender: {
      type: DataTypes.ENUM('user', 'admin', 'ai'),
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    meta: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: 'messages',
    timestamps: true,
  }
);

ChatSession.hasMany(Message, { foreignKey: 'chatSessionId' });
Message.belongsTo(ChatSession, { foreignKey: 'chatSessionId' });

export default Message;

