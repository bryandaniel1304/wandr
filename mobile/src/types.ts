export type Role = 'user' | 'planner';

export type User = {
  id: number;
  email: string;
  name: string;
  displayName: string;
  companionName: string | null;
  initials: string;
  role: Role;
  title: string | null;
  plannerNote: string | null;
  areaHome: string | null;
};

export type Vibe = {
  slug: string;
  name: string;
  icon: string;
  tint: string;
  blurb: string;
};

export type PackageSummary = {
  id: number;
  slug: string;
  title: string;
  vibeSlug: string;
  summary: string;
  destinationCount: number;
  startTime: string;
  endTime: string;
  priceFrom: number;
  priceLabel: string;
  rating: number;
  reviewCount: number;
  areaLabel: string;
  icon: string;
  tint: string;
};

export type PreviewStop = {
  id: number;
  time: string;
  endTime: string;
  title: string;
  venue: string;
  placeName: string;
  neighborhood: string;
  address: string;
  lat: number | null;
  lng: number | null;
  category: string;
  notes: string;
  reminderAt: string | null;
};

export type PackageDetail = PackageSummary & { stops: PreviewStop[] };

export type MoneyTier = {
  tier: 'plan' | 'full';
  serviceFee: number;
  foodTotal: number;
  ticketTotal: number;
  transportTotal: number;
  activityTotal: number;
  payable: number;
  perPerson: number;
};

export type Quote = {
  packageSlug: string;
  title: string;
  partyCount: number;
  budgetPerPerson: number;
  plan: MoneyTier;
  full: MoneyTier;
  stops: PreviewStop[];
};

export type ItineraryStop = {
  id: number;
  time: string;
  endTime: string;
  title: string;
  venue: string;
  placeName: string;
  neighborhood: string;
  address: string;
  lat: number | null;
  lng: number | null;
  category: string;
  status: string;
  label: string;
  costEstimate: number;
  reminderMinutes: number;
  reminderAt: string | null;
  notes: string;
  sortOrder: number;
};

export type Reminder = {
  itemId: number;
  time: string;
  title: string;
  at: string | null;
  lead: number;
};

export type Booking = {
  id: number;
  code: string;
  title: string;
  serviceTier: 'plan' | 'full';
  date: string;
  partyType: string;
  partyCount: number;
  budgetPerPerson: number;
  vibe: string;
  area: string;
  notes: string;
  revisionLog: string;
  status: string;
  badge: string;
  serviceFee: number;
  foodTotal: number;
  ticketTotal: number;
  transportTotal: number;
  activityTotal: number;
  grandTotal: number;
  amountPaid: number | null;
  paymentMethod: string | null;
  paymentStatus: string | null;
  paymentRef: string | null;
  paidAt: string | null;
  packageSlug: string | null;
  icon: string;
  tint: string;
  startTime: string;
  endTime: string;
  destinationCount: number;
  user: { id: number; name: string; displayName: string; initials: string };
  planner: { id: number; name: string; displayName: string; initials: string; title: string | null };
  reminders?: Reminder[];
  stops?: ItineraryStop[];
  createdAt: string;
};

export type ChatAttachment = {
  type: 'draft' | 'update';
  title: string;
  subtitle: string;
  bookingId: number;
  cta: string;
};

export type ChatMessage = {
  id: number;
  bookingId: number;
  senderId: number;
  senderRole: 'user' | 'planner';
  senderName: string;
  senderInitials: string;
  body: string;
  attachment: ChatAttachment | null;
  createdAt: string;
};

export type Conversation = {
  bookingId: number;
  title: string;
  date: string;
  status: string;
  badge: string;
  serviceTier: 'plan' | 'full';
  otherName: string;
  otherInitials: string;
  otherTitle: string;
  lastBody: string;
  lastAt: string;
  unread: boolean;
};
