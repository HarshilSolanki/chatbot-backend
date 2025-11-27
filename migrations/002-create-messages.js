export const up = async (queryInterface, Sequelize) => {
  await queryInterface.createTable('messages', {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
    },
    chatSessionId: {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'chat_sessions',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    sender: {
      type: Sequelize.ENUM('user', 'admin', 'ai'),
      allowNull: false,
    },
    content: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    meta: {
      type: Sequelize.JSONB,
      allowNull: true,
    },
    isRead: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: Sequelize.DATE,
      allowNull: false,
    },
  });

  await queryInterface.addIndex('messages', ['chatSessionId']);
  await queryInterface.addIndex('messages', ['createdAt']);
};

export const down = async (queryInterface) => {
  await queryInterface.dropTable('messages');
};

