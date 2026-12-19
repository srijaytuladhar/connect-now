export interface User {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  /** ISO 8601 date, YYYY-MM-DD */
  startDate: string;
  endDate: string | null;
  current: boolean;
}

export interface Experience {
  id: string;
  company: string;
  jobTitle: string;
  /** Optional, so entries saved before this field existed stay valid. */
  description?: string;
  /** ISO 8601 date, YYYY-MM-DD */
  startDate: string;
  endDate: string | null;
  current: boolean;
}

export interface Profile {
  userId: string;
  fullName: string;
  title: string;
  address: string;
  workplace: string;
  yearsOfExperience: number | null;
  education: Education[];
  experience: Experience[];
  updatedAt: string;
}

/** A profile without any link to a local account. This is what gets shared. */
export type ProfileData = Omit<Profile, 'userId'>;

export type BasicInfo = Pick<
  Profile,
  'fullName' | 'title' | 'address' | 'workplace' | 'yearsOfExperience'
>;

export interface SharePayload {
  v: 1;
  profile: ProfileData;
}
