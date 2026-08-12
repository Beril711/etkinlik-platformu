export interface Tenant {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  primaryColor: string | null;
  contactEmail: string | null;
  website: string | null;
  instagram: string | null;
  twitter: string | null;
  facebook: string | null;
  linkedin: string | null;
  youtube: string | null;
}

export type CustomFieldType = 'text' | 'textarea' | 'number' | 'email' | 'phone' | 'select' | 'checkbox';

export interface CustomFieldDef {
  id: string;
  label: string;
  type: CustomFieldType;
  required: boolean;
  options?: string[];
  placeholder?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  venue: string | null;
  venueAddress: string | null;
  venueMapUrl: string | null;
  isPublished: boolean;
  isActive: boolean;
  tenantId: string;
  customFields: CustomFieldDef[] | null;
}

export interface Speaker {
  id: string;
  fullName: string;
  title: string | null;
  bio: string | null;
  linkedin: string | null;
  twitter: string | null;
  website: string | null;
  photo: string | null;
  eventId: string;
}

export interface Session {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  hall: string | null;
  orderIndex: number;
  eventId: string;
  speakerId: string | null;
  speakerIds: string[] | null;
  speaker?: Speaker | null;
}

export type SponsorLevel = 'main' | 'support' | 'media';

export interface Sponsor {
  id: string;
  name: string;
  logo: string | null;
  level: SponsorLevel;
  website: string | null;
  eventId: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  isPublished: boolean;
  publishedAt: string | null;
  eventId: string;
  createdAt: string;
}