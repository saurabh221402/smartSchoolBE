const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/mysqlDatabase');

const Tenant = sequelize.define(
  'Tenant',
  {
    tenant_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'tenants',
    timestamps: false,
  }
);

module.exports = Tenant;
