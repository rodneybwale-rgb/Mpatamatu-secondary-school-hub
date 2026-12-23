import {
  StudentRecord,
  Club,
  CalendarEvent,
  ChatGroup,
  ChatMessage,
  PushNotification,
  Badge,
  AssignmentTask,
  ConferenceSlot,
  ConferenceBooking,
  LibraryResource,
} from '../types';

export const OFFICIAL_CONTACT = {
  name: 'Rodney Bwale',
  role: 'Systems Administrator & ICT Support Coordinator',
  email: 'rodneybwale@gmail.com',
  phone: '+260973485009',
  avatar: '/assets/aistudio/Facebook_creation_AE93975F-52CB-4968-9BE3-83580C365A42_c565d725.jpeg',
  schoolName: 'Mpatamatu Secondary School',
  centerCode: '050525019',
  campusImage: '/assets/aistudio/FB_IMG_1795070316630_3f5fbfd9.jpg',
  address: 'Section 24, Mpatamatu Township, P.O. Box 250012, Luanshya, Copperbelt Province, Zambia',
  motto: 'Prosperity Through Hard Work',
  foundedYear: 1968,
  totalCapacity: 650,
};

export const ACADEMIC_BADGES: Badge[] = [];

export const INITIAL_ASSIGNMENTS: AssignmentTask[] = [];

export function generateAllStudents(): StudentRecord[] {
  return [];
}

export const CONFERENCE_SLOTS: ConferenceSlot[] = [];

export const INITIAL_BOOKINGS: ConferenceBooking[] = [];

export const LIBRARY_RESOURCES: LibraryResource[] = [];

export const CLUBS: Club[] = [];

export const CALENDAR_EVENTS: CalendarEvent[] = [];

export const INITIAL_CHAT_GROUPS: ChatGroup[] = [];

export const INITIAL_CHAT_MESSAGES: Record<string, ChatMessage[]> = {};

export const INITIAL_PUSH_NOTIFICATIONS: PushNotification[] = [];
