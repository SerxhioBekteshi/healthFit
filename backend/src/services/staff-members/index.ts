import type { GymLocation as LocationRow, StaffMember as StaffRow } from '@prisma/client';
import { NotFoundError, ValidationError } from '@/errors';
import type { TenantContext } from '@/tenant/context';
import { retryOnConflict } from '@/utils/transactions';
import type { StaffMember } from '@gym/shared/types';
import type { StaffMemberFormValues } from '@gym/shared/validation/staff-members';

type StaffWithLocation = StaffRow & { location: LocationRow };
const withLocation = { location: true } as const;

const toDto = (row: StaffWithLocation): StaffMember => ({
  id: row.id,
  gymId: row.gymId,
  locationId: row.locationId,
  locationName: row.location.name,
  fullName: row.fullName,
  specialty: row.specialty,
  isActive: row.isActive,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const requireStaffMember = async (
  ctx: TenantContext,
  id: string
): Promise<StaffWithLocation> => {
  const row = await ctx.db.staffMember.findFirst({ where: { id }, include: withLocation });
  if (!row) {
    throw new NotFoundError('Staff member not found.');
  }
  return row;
};

export const staffMemberService = {
  async list(ctx: TenantContext): Promise<StaffMember[]> {
    const rows = await ctx.db.staffMember.findMany({
      include: withLocation,
      orderBy: { fullName: 'asc' },
    });
    return rows.map(toDto);
  },

  async create(
    ctx: TenantContext,
    input: StaffMemberFormValues
  ): Promise<StaffMember> {
    const location = await ctx.db.gymLocation.findFirst({
      where: { id: input.locationId, isActive: true },
    });
    if (!location) throw new NotFoundError('Active location not found.');
    const row = await ctx.db.staffMember.create({
      data: { gymId: ctx.gymId, ...input },
      include: withLocation,
    });
    return toDto(row);
  },

  async update(
    ctx: TenantContext,
    id: string,
    input: StaffMemberFormValues
  ): Promise<StaffMember> {
    await retryOnConflict(() =>
      ctx.db.$transaction(async (tx) => {
        const current = await tx.staffMember.findFirst({ where: { id } });
        if (!current) throw new NotFoundError('Staff member not found.');
        if (input.locationId !== current.locationId) {
          const location = await tx.gymLocation.findFirst({
            where: { id: input.locationId, isActive: true },
          });
          if (!location) throw new NotFoundError('Active location not found.');
          const assigned = await tx.gymClass.findFirst({
            where: { staffMemberId: id },
            select: { id: true },
          });
          if (assigned) {
            throw new ValidationError('Reassign this instructor’s classes before moving them to another location.');
          }
        }
        await tx.staffMember.updateMany({ where: { id }, data: input });
      }, { isolationLevel: 'Serializable' })
    );
    return toDto(await requireStaffMember(ctx, id));
  },

  async setActive(
    ctx: TenantContext,
    id: string,
    isActive: boolean
  ): Promise<StaffMember> {
    await requireStaffMember(ctx, id);
    await ctx.db.staffMember.updateMany({ where: { id }, data: { isActive } });
    return toDto(await requireStaffMember(ctx, id));
  },
};
