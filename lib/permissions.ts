import { prisma } from "@/lib/prisma";

export enum Permission {
  VIEW_TESTIMONIALS = "view_testimonials",
  MANAGE_TESTIMONIALS = "manage_testimonials",
  EDIT_SPACE_SETTINGS = "edit_space_settings",
  MANAGE_TEAM = "manage_team",
  VIEW_ANALYTICS = "view_analytics",
  MANAGE_BILLING = "manage_billing",
}

export enum TeamRole {
  VIEWER = "VIEWER",
  EDITOR = "EDITOR",
  ADMIN = "ADMIN",
}

const ROLE_PERMISSIONS = {
  [TeamRole.VIEWER]: [
    Permission.VIEW_TESTIMONIALS,
    Permission.VIEW_ANALYTICS,
  ],
  [TeamRole.EDITOR]: [
    Permission.VIEW_TESTIMONIALS,
    Permission.MANAGE_TESTIMONIALS,
    Permission.VIEW_ANALYTICS,
  ],
  [TeamRole.ADMIN]: [
    Permission.VIEW_TESTIMONIALS,
    Permission.MANAGE_TESTIMONIALS,
    Permission.EDIT_SPACE_SETTINGS,
    Permission.MANAGE_TEAM,
    Permission.VIEW_ANALYTICS,
    Permission.MANAGE_BILLING,
  ],
};

export function hasPermission(role: TeamRole, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions ? permissions.includes(permission) : false;
}

export async function getUserPermissionsForSpace(
  userId: string,
  spaceId: string
): Promise<{
  isOwner: boolean;
  role: TeamRole | null;
  permissions: Permission[];
}> {
  // Check if user is the space owner
  const space = await prisma.space.findFirst({
    where: {
      id: spaceId,
      userId,
    },
  });

  if (space) {
    return {
      isOwner: true,
      role: TeamRole.ADMIN,
      permissions: ROLE_PERMISSIONS[TeamRole.ADMIN],
    };
  }

  // Check if user is a team member
  const teamMember = await prisma.teamMember.findUnique({
    where: {
      userId_spaceId: {
        userId,
        spaceId,
      },
    },
  });

  if (teamMember) {
    const role = teamMember.role as TeamRole;
    return {
      isOwner: false,
      role,
      permissions: ROLE_PERMISSIONS[role],
    };
  }

  // No access
  return {
    isOwner: false,
    role: null,
    permissions: [],
  };
}

export async function checkPermission(
  userId: string,
  spaceId: string,
  permission: Permission
): Promise<boolean> {
  const { permissions } = await getUserPermissionsForSpace(userId, spaceId);
  return permissions.includes(permission);
}

export function canManageTestimonials(role: TeamRole | null): boolean {
  if (!role) return false;
  return hasPermission(role, Permission.MANAGE_TESTIMONIALS);
}

export function canEditSpaceSettings(role: TeamRole | null): boolean {
  if (!role) return false;
  return hasPermission(role, Permission.EDIT_SPACE_SETTINGS);
}

export function canManageTeam(role: TeamRole | null): boolean {
  if (!role) return false;
  return hasPermission(role, Permission.MANAGE_TEAM);
}

export function canViewAnalytics(role: TeamRole | null): boolean {
  if (!role) return false;
  return hasPermission(role, Permission.VIEW_ANALYTICS);
}
