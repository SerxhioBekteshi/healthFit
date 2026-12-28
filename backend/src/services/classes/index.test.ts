import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import type { TenantContext } from '@/tenant/context';
import { createTenantDb } from '@/tenant/scopedDb';
import { classService } from '@/services/classes';
import { gymLocationService } from '@/services/gym-locations';
import { openingHoursService } from '@/services/opening-hours';
import { staffMemberService } from '@/services/staff-members';
import { NotFoundError, ValidationError } from '@/errors';
import type { ClassFormValues } from '@gym/shared/validation/classes';

const prisma = new PrismaClient();

let gymAId: string;
let gymBId: string;
let locationAId: string;
let locationA2Id: string;
let locationBId: string;

const adminContext = (gymId: string): TenantContext => ({
  user: {
    id: `admin-${gymId}`,
    email: `admin-${gymId}@test.dev`,
    name: 'Admin',
    role: 'gym_admin',
    gymId,
  },
  role: 'gym_admin',
  gymId,
  clientId: null,
  db: createTenantDb(prisma, gymId),
});

const clientContext = (gymId: string): TenantContext => ({
  ...adminContext(gymId),
  role: 'client',
  clientId: 'client-1',
});

const classInput = (overrides: Partial<ClassFormValues>): ClassFormValues => ({
  name: 'Abs',
  locationId: locationAId,
  description: '',
  weekdays: [1, 3],
  startTime: '18:00',
  endTime: '19:00',
  staffMemberId: '',
  ...overrides,
});

const wipe = async (): Promise<void> => {
  await prisma.gymClass.deleteMany();
  await prisma.staffMember.deleteMany();
  await prisma.gym.deleteMany();
};

beforeEach(async () => {
  expect(process.env.DATABASE_URL).toContain('gym_app_test');
  await wipe();
  gymAId = (await prisma.gym.create({ data: { name: 'A' } })).id;
  gymBId = (await prisma.gym.create({ data: { name: 'B' } })).id;
  locationAId = (await prisma.gymLocation.create({ data: { gymId: gymAId, name: 'Main' } })).id;
  locationA2Id = (await prisma.gymLocation.create({ data: { gymId: gymAId, name: 'West' } })).id;
  locationBId = (await prisma.gymLocation.create({ data: { gymId: gymBId, name: 'Other' } })).id;
});

afterAll(async () => {
  await wipe();
  await prisma.$disconnect();
});

describe('classService', () => {
  it('puts a staff member in front of a class and shows it to members', async () => {
    const admin = adminContext(gymAId);
    const ana = await staffMemberService.create(admin, {
      locationId: locationAId,
      fullName: 'Ana',
      specialty: 'Abs',
    });
    const created = await classService.create(
      admin,
      classInput({ staffMemberId: ana.id, weekdays: [3, 1, 3] })
    );
    expect(created.weekdays).toEqual([1, 3]);
    expect(created.staffMemberName).toBe('Ana');

    const hidden = await classService.create(
      admin,
      classInput({ name: 'Hidden', startTime: '07:00', endTime: '08:00' })
    );
    await classService.setActive(admin, hidden.id, false);

    const forMember = await classService.list(clientContext(gymAId));
    expect(forMember.map((item) => item.name)).toEqual(['Abs']);
    expect(await classService.list(admin)).toHaveLength(2);
  });

  it('does not let one instructor teach two overlapping classes', async () => {
    const admin = adminContext(gymAId);
    const ana = await staffMemberService.create(admin, {
      locationId: locationAId,
      fullName: 'Ana',
      specialty: '',
    });
    await classService.create(admin, classInput({ staffMemberId: ana.id }));

    await expect(
      classService.create(
        admin,
        classInput({
          name: 'Aerobics',
          staffMemberId: ana.id,
          weekdays: [3, 5],
          startTime: '18:30',
          endTime: '19:30',
        })
      )
    ).rejects.toThrow(/Ana already teaches Abs/);

    // Back to back, another day, or another instructor are fine.
    await expect(
      classService.create(
        admin,
        classInput({
          name: 'Aerobics',
          staffMemberId: ana.id,
          startTime: '19:00',
          endTime: '20:00',
        })
      )
    ).resolves.toBeTruthy();
    await expect(
      classService.create(
        admin,
        classInput({ name: 'Yoga', staffMemberId: ana.id, weekdays: [2] })
      )
    ).resolves.toBeTruthy();
    await expect(
      classService.create(admin, classInput({ name: 'Zumba' }))
    ).resolves.toBeTruthy();
  });

  it('can edit a class without clashing with itself', async () => {
    const admin = adminContext(gymAId);
    const ana = await staffMemberService.create(admin, {
      locationId: locationAId,
      fullName: 'Ana',
      specialty: '',
    });
    const created = await classService.create(
      admin,
      classInput({ staffMemberId: ana.id })
    );
    const updated = await classService.update(
      admin,
      created.id,
      classInput({ staffMemberId: ana.id, endTime: '19:30' })
    );
    expect(updated.endTime).toBe('19:30');
  });

  it('only assigns active staff of the same gym', async () => {
    const admin = adminContext(gymAId);
    const other = await staffMemberService.create(adminContext(gymBId), {
      locationId: locationBId,
      fullName: 'Other',
      specialty: '',
    });
    await expect(
      classService.create(admin, classInput({ staffMemberId: other.id }))
    ).rejects.toBeInstanceOf(NotFoundError);

    const ana = await staffMemberService.create(admin, {
      locationId: locationAId,
      fullName: 'Ana',
      specialty: '',
    });
    await expect(
      classService.create(admin, classInput({ locationId: locationA2Id, staffMemberId: ana.id }))
    ).rejects.toThrow('Instructor must belong to this class location.');
    await staffMemberService.setActive(admin, ana.id, false);
    await expect(
      classService.create(admin, classInput({ staffMemberId: ana.id }))
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('keeps classes of other gyms out of reach', async () => {
    const created = await classService.create(
      adminContext(gymAId),
      classInput({})
    );
    await expect(
      classService.remove(adminContext(gymBId), created.id)
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(await classService.list(adminContext(gymBId))).toHaveLength(0);
    await expect(
      classService.update(adminContext(gymBId), created.id, classInput({}))
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('scopes classes to a location and never accepts another gym location', async () => {
    const admin = adminContext(gymAId);
    await expect(
      classService.create(admin, classInput({ locationId: locationBId }))
    ).rejects.toBeInstanceOf(NotFoundError);
    const main = await classService.create(admin, classInput({}));
    const west = await classService.create(admin, classInput({ locationId: locationA2Id }));
    expect(main.locationName).toBe('Main');
    expect(west.locationName).toBe('West');
    await classService.update(admin, main.id, classInput({ name: 'Yoga', locationId: locationA2Id }));
    expect((await classService.list(admin)).filter((item) => item.locationId === locationA2Id)).toHaveLength(2);
    await expect(
      classService.update(admin, main.id, classInput({ locationId: locationBId }))
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('uses the class location for opening hours and closing checks', async () => {
    const admin = adminContext(gymAId);
    const gymClass = await classService.create(admin, classInput({}));
    const days = Array.from({ length: 7 }, (_, index) => ({
      weekday: index + 1,
      opensAt: '06:00',
      closesAt: '17:00',
    }));
    await openingHoursService.update(admin, locationA2Id, { days });
    await expect(openingHoursService.update(admin, locationAId, { days }))
      .rejects.toBeInstanceOf(ValidationError);
    await expect(gymLocationService.setActive(admin, locationAId, false))
      .rejects.toThrow('Hide classes at this location');
    await classService.setActive(admin, gymClass.id, false);
    await gymLocationService.setActive(admin, locationAId, false);
    expect(await classService.list(clientContext(gymAId))).toHaveLength(0);
    await expect(classService.setActive(admin, gymClass.id, true))
      .rejects.toBeInstanceOf(ValidationError);
  });

  it('seeds each new location independently', async () => {
    const admin = adminContext(gymAId);
    await prisma.gym.update({ where: { id: gymAId }, data: { opensAt: '08:00', closesAt: '20:00' } });
    const location = await gymLocationService.create(admin, {
      name: 'New', address: 'Street 2', phone: '', latitude: 41, longitude: 19, mapUrl: '',
    });
    const seeded = (await classService.list(admin)).filter((item) => item.locationId === location.id);
    expect(seeded).toHaveLength(8);
    expect(seeded.every((item) => item.staffMemberId === null)).toBe(true);
    expect(seeded.find((item) => item.name === 'Spinning')?.isActive).toBe(false);
    const active = seeded.find((item) => item.isActive);
    if (!active) throw new Error('Expected an active default class.');
    await classService.setActive(admin, active.id, false);
    expect((await classService.list(admin)).filter((item) => item.locationId === location.id && item.isActive)).toHaveLength(
      seeded.filter((item) => item.isActive).length - 1
    );
  });

  it('keeps staff at their location until their classes are reassigned', async () => {
    const admin = adminContext(gymAId);
    await expect(
      staffMemberService.create(admin, { locationId: locationBId, fullName: 'Other', specialty: '' })
    ).rejects.toBeInstanceOf(NotFoundError);
    const staff = await staffMemberService.create(admin, {
      locationId: locationAId, fullName: 'Coach', specialty: '',
    });
    const gymClass = await classService.create(admin, classInput({ staffMemberId: staff.id }));
    await expect(
      staffMemberService.update(admin, staff.id, { locationId: locationA2Id, fullName: 'Coach', specialty: '' })
    ).rejects.toBeInstanceOf(ValidationError);
    await classService.update(admin, gymClass.id, classInput({ staffMemberId: '' }));
    const moved = await staffMemberService.update(admin, staff.id, {
      locationId: locationA2Id, fullName: 'Coach', specialty: '',
    });
    expect(moved.locationName).toBe('West');
  });
});
