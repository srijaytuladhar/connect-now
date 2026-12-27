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

/** A picture the user picked, kept on this phone. */
export interface StoredImage {
  /** A file name in the app's image folder, or a data: URI in the browser. */
  uri: string;
  width: number;
  height: number;
}

export type CardSide = 'front' | 'back';

/** Photos of the user's printed office business card. */
export type OfficeCardImages = Partial<Record<CardSide, StoredImage>>;

export interface Profile {
  userId: string;
  fullName: string;
  title: string;
  address: string;
  workplace: string;
  yearsOfExperience: number | null;
  education: Education[];
  experience: Experience[];
  /** Optional, so profiles saved before these fields existed stay valid. */
  email?: string;
  phone?: string;
  /** Stays on this phone, like the office card. */
  photo?: StoredImage;
  /** Company logo for the generated card. Stays on this phone. */
  logo?: StoredImage;
  /** Stays on this phone: pictures are too large for a QR code. */
  officeCard?: OfficeCardImages;
  updatedAt: string;
}

/** A profile without any link to a local account. This is what gets shared. */
export type ProfileData = Omit<Profile, 'userId'>;

export type BasicInfo = Pick<
  Profile,
  'fullName' | 'title' | 'address' | 'workplace' | 'yearsOfExperience' | 'email' | 'phone'
>;

/** Someone whose card you saved. */
export interface Contact {
  id: string;
  profile: ProfileData;
  savedAt: string;
  /** Where the two of you first met, written by the user. */
  metAt?: string;
}

export interface SharePayload {
  v: 1;
  profile: ProfileData;
}
