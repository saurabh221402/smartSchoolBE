const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/mysqlDatabase');

const UserWorkspace = sequelize.define(
  'UserWorkspace',
  {
    user_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    workspace_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    role_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'user_workspaces',
    timestamps: false,
  }
);

module.exports = UserWorkspace;
