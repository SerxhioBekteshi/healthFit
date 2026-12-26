import type { Gender } from '../clients';
import type { PlanOffer } from '../price-offers';

export type MembershipPlanType =
  | 'monthly'
  | 'three_months'
  | 'six_months'
  | 'yearly'
  | 'visit_based'
  | 'personal_training';

export interface MembershipPlan {
  id: string;
  gymId: string;
  name: string;
  type: MembershipPlanType;
  durationDays: number;
  visitCount: number;
  gender: Gender;
  // Check-ins allowed per week; 0 means no weekly cap.
  weeklyVisits: number;
  price: number;
  // Optional packages for this plan. The regular price remains available separately.
  offers: PlanOffer[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MembershipChoice {
  plan: MembershipPlan;
  offer: PlanOffer | null;
}
