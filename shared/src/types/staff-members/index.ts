export interface StaffMember {
  id: string;
  gymId: string;
  locationId: string;
  locationName: string;
  fullName: string;
  // What they teach or train, for example "Abs & core".
  specialty: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
