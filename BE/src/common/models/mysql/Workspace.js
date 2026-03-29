const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/mysqlDatabase');

const Workspace = sequelize.define(
  'Workspace',
  {
    workspace_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    tenant_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'workspaces',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['tenant_id', 'name'],
      },
    ],
  }
);

module.exports = Workspace;
