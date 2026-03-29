const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/mysqlDatabase');

const Permission = sequelize.define(
  'Permission',
  {
    permission_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: 'permissions',
    timestamps: false,
  }
);

module.exports = Permission;
