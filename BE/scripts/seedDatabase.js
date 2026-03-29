const bcrypt = require('bcryptjs');
const { sequelize, Tenant, User, Workspace, Role, Permission, UserWorkspace } = require('../src/common/models/mysql');

/**
 * Seed database with test data
 * Run this script: node scripts/seedDatabase.js
 */

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Sync database (create tables if they don't exist)
    await sequelize.sync({ force: false });
    console.log('✅ Database synced\n');

    // 1. Create Tenants
    console.log('📋 Creating tenants...');
    const [tenant1] = await Tenant.findOrCreate({
      where: { tenant_id: 1 },
      defaults: { name: 'ABC School' },
    });
    console.log(`✅ Tenant created: ${tenant1.name} (ID: ${tenant1.tenant_id})\n`);

    // 2. Create Roles
    console.log('👔 Creating roles...');
    const roles = [
      { name: 'Superadmin', description: 'Full system access across all tenants' },
      { name: 'Workspace Administrator', description: 'Full access to manage workspace' },
      { name: 'Business Analyst', description: 'Analytics and reporting access' },
      { name: 'Teacher', description: 'Teaching and student management' },
      { name: 'Student', description: 'Student portal access' },
    ];

    const createdRoles = {};
    for (const roleData of roles) {
      const [role] = await Role.findOrCreate({
        where: { name: roleData.name },
        defaults: roleData,
      });
      createdRoles[roleData.name] = role;
      console.log(`✅ Role created: ${role.name} (ID: ${role.role_id})`);
    }
    console.log('');

    // 3. Create Permissions
    console.log('🔐 Creating permissions...');
    const permissions = [
      { name: 'analytics_enabled' },
      { name: 'manage_users' },
      { name: 'manage_workspaces' },
      { name: 'manage_content' },
      { name: 'view_reports' },
      { name: 'manage_settings' },
    ];

    for (const permData of permissions) {
      await Permission.findOrCreate({
        where: { name: permData.name },
        defaults: permData,
      });
      console.log(`✅ Permission created: ${permData.name}`);
    }
    console.log('');

    // 4. Create Workspaces
    console.log('🏢 Creating workspaces...');
    const [workspace1] = await Workspace.findOrCreate({
      where: { workspace_id: 1 },
      defaults: {
        tenant_id: tenant1.tenant_id,
        name: 'Sunbeam Delhi',
      },
    });
    const [workspace2] = await Workspace.findOrCreate({
      where: { workspace_id: 2 },
      defaults: {
        tenant_id: tenant1.tenant_id,
        name: 'Sunbeam Noida',
      },
    });
    console.log(`✅ Workspace created: ${workspace1.name} (ID: ${workspace1.workspace_id})`);
    console.log(`✅ Workspace created: ${workspace2.name} (ID: ${workspace2.workspace_id})\n`);

    // 5. Create Test Users
    console.log('👤 Creating users...');

    // Superadmin user
    const password_hash = await bcrypt.hash('Admin@123', 10);
    const [superadmin] = await User.findOrCreate({
      where: { email: 'admin@abcschool.com' },
      defaults: {
        tenant_id: tenant1.tenant_id,
        username: 'saurabh',
        name: 'Saurabh Gupta',
        email: 'admin@abcschool.com',
        password_hash,
        is_superadmin: true,
      },
    });
    console.log(`✅ Superadmin created: ${superadmin.username} (${superadmin.email})`);
    console.log(`   Password: Admin@123`);

    // Regular admin user
    const adminPasswordHash = await bcrypt.hash('Password@123', 10);
    const [adminUser] = await User.findOrCreate({
      where: { email: 'workspace.admin@abcschool.com' },
      defaults: {
        tenant_id: tenant1.tenant_id,
        username: 'workspace_admin',
        name: 'Workspace Admin',
        email: 'workspace.admin@abcschool.com',
        password_hash: adminPasswordHash,
        is_superadmin: false,
      },
    });
    console.log(`✅ Admin user created: ${adminUser.username} (${adminUser.email})`);
    console.log(`   Password: Password@123`);

    // Teacher user
    const teacherPasswordHash = await bcrypt.hash('Teacher@123', 10);
    const [teacherUser] = await User.findOrCreate({
      where: { email: 'teacher@abcschool.com' },
      defaults: {
        tenant_id: tenant1.tenant_id,
        username: 'teacher1',
        name: 'John Teacher',
        email: 'teacher@abcschool.com',
        password_hash: teacherPasswordHash,
        is_superadmin: false,
      },
    });
    console.log(`✅ Teacher user created: ${teacherUser.username} (${teacherUser.email})`);
    console.log(`   Password: Teacher@123\n`);

    // 6. Assign Users to Workspaces with Roles
    console.log('🔗 Creating user-workspace assignments...');

    // Superadmin in both workspaces as Workspace Administrator
    await UserWorkspace.findOrCreate({
      where: {
        user_id: superadmin.user_id,
        workspace_id: workspace1.workspace_id,
      },
      defaults: {
        role_id: createdRoles['Workspace Administrator'].role_id,
      },
    });
    await UserWorkspace.findOrCreate({
      where: {
        user_id: superadmin.user_id,
        workspace_id: workspace2.workspace_id,
      },
      defaults: {
        role_id: createdRoles['Workspace Administrator'].role_id,
      },
    });
    console.log(`✅ Assigned ${superadmin.username} to both workspaces as Workspace Administrator`);

    // Admin user in Delhi workspace
    await UserWorkspace.findOrCreate({
      where: {
        user_id: adminUser.user_id,
        workspace_id: workspace1.workspace_id,
      },
      defaults: {
        role_id: createdRoles['Workspace Administrator'].role_id,
      },
    });
    console.log(`✅ Assigned ${adminUser.username} to Sunbeam Delhi as Workspace Administrator`);

    // Teacher in both workspaces
    await UserWorkspace.findOrCreate({
      where: {
        user_id: teacherUser.user_id,
        workspace_id: workspace1.workspace_id,
      },
      defaults: {
        role_id: createdRoles['Teacher'].role_id,
      },
    });
    await UserWorkspace.findOrCreate({
      where: {
        user_id: teacherUser.user_id,
        workspace_id: workspace2.workspace_id,
      },
      defaults: {
        role_id: createdRoles['Teacher'].role_id,
      },
    });
    console.log(`✅ Assigned ${teacherUser.username} to both workspaces as Teacher\n`);

    console.log('🎉 Database seeding completed successfully!\n');
    console.log('📝 Test Credentials:');
    console.log('====================');
    console.log('1. Superadmin:');
    console.log('   Username: saurabh');
    console.log('   Email: admin@abcschool.com');
    console.log('   Password: Admin@123\n');
    console.log('2. Workspace Admin:');
    console.log('   Username: workspace_admin');
    console.log('   Email: workspace.admin@abcschool.com');
    console.log('   Password: Password@123\n');
    console.log('3. Teacher:');
    console.log('   Username: teacher1');
    console.log('   Email: teacher@abcschool.com');
    console.log('   Password: Teacher@123\n');

    console.log('🚀 You can now:');
    console.log('   1. Login with any of the above credentials');
    console.log('   2. Use the token to create new users');
    console.log('   3. Test user creation API\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeding
seedDatabase();
