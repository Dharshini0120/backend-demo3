// src/seeds/roles-permissions.seed.ts
export const RolesPermissionsSeed = [
  {
    roleslug: 'superadmin',
    roleName: 'Super Admin',
    modules: [
      {
        slug: 'dashboard',
        name: 'Dashboard',
        permissions: { create: false, view: true, update: false, delete: false },
      },
      {
        slug: 'user_management',
        name: 'User Management',
        permissions: { create: true, view: true, update: true, delete: true },
      },
      {
        slug: 'assessment_engine',
        name: 'Assessment Engine',
        permissions: { create: true, view: true, update: true, delete: true },
      },
      {
        slug: 'assessment_list',
        name: 'Assessment List',
        permissions: { create: false, view: true, update: false, delete: false },
      },
      {
        slug: 'settings',
        name: 'Settings',
        permissions: { create: false, view: true, update: true, delete: false },
      },
      {
        slug: 'audit_logs',
        name: 'Audit Logs',
        permissions: { create: false, view: true, update: false, delete: false },
      },
    ],
  },
  {
    roleslug: 'admin',
    roleName: 'Admin',
    modules: [
      {
        slug: 'dashboard',
        name: 'Dashboard',
        permissions: { create: false, view: true, update: false, delete: false },
      },
      {
        slug: 'assessment_engine',
        name: 'Assessment Engine',
        permissions: { create: true, view: true, update: true, delete: true },
      },
      {
        slug: 'settings',
        name: 'Settings',
        permissions: { create: false, view: true, update: true, delete: false },
      },
    ],
  },
  {
    roleName: 'User',
    roleslug: 'user',
    modules: [
      {
        slug: 'dashboard',
        name: 'Dashboard',
        permissions: { create: false, view: true, update: false, delete: false },
      },
      {
        slug: 'assessment_list',
        name: 'Assessment List',
        permissions: { create: false, view: true, update: false, delete: false },
      },
      {
        slug: 'settings',
        name: 'Settings',
        permissions: { create: false, view: true, update: false, delete: false },
      },
    ],
  },
];

