export const up = async (queryInterface, Sequelize) => {
  await queryInterface.createTable('chat_sessions', {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
    },
    sessionId: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
    },
    ip: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    deviceInfo: {
      type: Sequelize.JSONB,
      allowNull: true,
    },
    aiEnabled: {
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

  await queryInterface.addIndex('chat_sessions', ['sessionId']);
};

export const down = async (queryInterface) => {
  await queryInterface.dropTable('chat_sessions');
};

