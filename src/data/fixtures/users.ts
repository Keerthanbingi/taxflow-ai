import type { Organization, Role, User } from '../../types'

export const roles = {
  preparer: {
    id: 'role-preparer',
    kind: 'preparer',
    label: 'CPA / Preparer',
    description: 'Prepares returns, reviews evidence, and works with clients.',
    permissions: [
      'return:view',
      'return:edit',
      'document:view',
      'document:upload',
      'message:client',
      'note:internal',
      'request:manage',
    ],
  },
  reviewer: {
    id: 'role-reviewer',
    kind: 'reviewer',
    label: 'Reviewer',
    description: 'Reviews completed work and approves return changes.',
    permissions: [
      'return:view',
      'return:review',
      'return:approve',
      'document:view',
      'message:client',
      'note:internal',
    ],
  },
  client: {
    id: 'role-client',
    kind: 'client',
    label: 'Individual client',
    description: 'Provides documents, answers requests, and approves a return.',
    permissions: [
      'return:view',
      'document:view',
      'document:upload',
      'message:client',
    ],
  },
  firmAdministrator: {
    id: 'role-firm-administrator',
    kind: 'firmAdministrator',
    label: 'Firm administrator',
    description: 'Manages firm membership, ownership, and workflow settings.',
    permissions: [
      'return:view',
      'document:view',
      'note:internal',
      'request:manage',
      'firm:manage',
    ],
  },
} as const satisfies Record<string, Role>

export const organizations = {
  firm: {
    id: 'org-northstar-tax',
    name: 'Northstar Tax & Advisory',
    kind: 'taxFirm',
    memberIds: ['user-maya', 'user-alex', 'user-taylor'],
    simulated: true,
  },
  jordanHousehold: {
    id: 'org-jordan-household',
    name: 'Jordan Lee household',
    kind: 'clientHousehold',
    memberIds: ['user-jordan'],
    simulated: true,
  },
} as const satisfies Record<string, Organization>

export const users = {
  maya: {
    id: 'user-maya',
    name: 'Maya Chen',
    email: 'maya.chen@example.test',
    avatarInitials: 'MC',
    organizationIds: [organizations.firm.id],
    roleIds: [roles.preparer.id],
    activeRoleId: roles.preparer.id,
    simulated: true,
  },
  alex: {
    id: 'user-alex',
    name: 'Alex Rivera',
    email: 'alex.rivera@example.test',
    avatarInitials: 'AR',
    organizationIds: [organizations.firm.id],
    roleIds: [roles.reviewer.id],
    activeRoleId: roles.reviewer.id,
    simulated: true,
  },
  jordan: {
    id: 'user-jordan',
    name: 'Jordan Lee',
    email: 'jordan.lee@example.test',
    avatarInitials: 'JL',
    organizationIds: [organizations.jordanHousehold.id],
    roleIds: [roles.client.id],
    activeRoleId: roles.client.id,
    simulated: true,
  },
  taylor: {
    id: 'user-taylor',
    name: 'Taylor Morgan',
    email: 'taylor.morgan@example.test',
    avatarInitials: 'TM',
    organizationIds: [organizations.firm.id],
    roleIds: [roles.firmAdministrator.id],
    activeRoleId: roles.firmAdministrator.id,
    simulated: true,
  },
} as const satisfies Record<string, User>

export const userList: User[] = Object.values(users)
export const roleList: Role[] = Object.values(roles)
export const organizationList: Organization[] = Object.values(organizations)
