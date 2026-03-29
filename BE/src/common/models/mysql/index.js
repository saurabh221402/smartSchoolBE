const { sequelize } = require('../../config/mysqlDatabase');

// Import MySQL models
const Tenant = require('./Tenant');
const User = require('./User');
const Workspace = require('./Workspace');
const Role = require('./Role');
const Permission = require('./Permission');
const UserWorkspace = require('./UserWorkspace');

// Define associations
const setupAssociations = () => {
  // Tenant associations
  Tenant.hasMany(User, { foreignKey: 'tenant_id', as: 'users' });
  Tenant.hasMany(Workspace, { foreignKey: 'tenant_id', as: 'workspaces' });

  // User associations
  User.belongsTo(Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  User.hasMany(UserWorkspace, { foreignKey: 'user_id', as: 'userWorkspaces' });
  User.belongsToMany(Workspace, {
    through: UserWorkspace,
    foreignKey: 'user_id',
    otherKey: 'workspace_id',
    as: 'workspaces',
  });

  // Workspace associations
  Workspace.belongsTo(Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  Workspace.belongsToMany(User, {
    through: UserWorkspace,
    foreignKey: 'workspace_id',
    otherKey: 'user_id',
    as: 'users',
  });

  // UserWorkspace associations
  UserWorkspace.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  UserWorkspace.belongsTo(Workspace, { foreignKey: 'workspace_id', as: 'workspace' });
  UserWorkspace.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

  // Role associations
  Role.hasMany(UserWorkspace, { foreignKey: 'role_id', as: 'userWorkspaces' });
  Role.belongsToMany(Permission, {
    through: 'role_permissions',
    foreignKey: 'role_id',
    otherKey: 'permission_id',
    as: 'permissions',
  });

  // Permission associations
  Permission.belongsToMany(Role, {
    through: 'role_permissions',
    foreignKey: 'permission_id',
    otherKey: 'role_id',
    as: 'roles',
  });

};

// Initialize associations
setupAssociations();

module.exports = {
  sequelize,
  Tenant,
  User,
  Workspace,
  Role,
  Permission,
  UserWorkspace,
};
