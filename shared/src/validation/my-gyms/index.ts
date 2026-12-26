import { z } from 'zod';

export const myGymSwitchSchema = z.object({
  gymId: z.string().min(1, 'Choose a gym.'),
});

// Moves one gym to a position of the member's order (1 = primary); the others shift to make room.
export const myGymRankSchema = z.object({
  gymId: z.string().min(1, 'Choose a gym.'),
  rank: z.number().int().min(1),
});

export const exploreGymsQuerySchema = z.object({
  city: z.string().trim().min(1).max(100).optional(),
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export type MyGymSwitchValues = z.infer<typeof myGymSwitchSchema>;
export type MyGymRankValues = z.infer<typeof myGymRankSchema>;
export type ExploreGymsQuery = z.infer<typeof exploreGymsQuerySchema>;
