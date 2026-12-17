export type UserRole = 'pelanggan' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export interface Service {
  id: string;
  name: string;
  category: 'Haircut' | 'Beard' | 'Package' | 'Treatment';
  description: string;
  price: number;
  durationMinutes: number;
  image: string;
  features: string[];
  isPopular?: boolean;
  isActive: boolean;
}

export interface BarbershopProfile {
  name: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  openTime: string; // e.g. "09:00"
  closeTime: string; // e.g. "21:00"
  openDays: string;
  masterBarber: string;
  rating: number;
  reviewCount: number;
  facilities: string[];
}

export type BookingStatus = 'menunggu' | 'dilayani' | 'selesai' | 'dibatalkan';
export type BookingSource = 'online' | 'walk-in';
export type PaymentMethod = 'QRIS' | 'Transfer Bank' | 'E-Wallet' | 'Tunai';
export type PaymentStatus = 'belum_bayar' | 'menunggu_verifikasi' | 'lunas' | 'refund';

export interface ServiceSnapshot {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
}

export interface Booking {
  id: string;
  bookingCode: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  source: BookingSource;
  serviceIds: string[];
  services: ServiceSnapshot[];
  totalDuration: number;
  totalPrice: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: BookingStatus;
  cancelReason?: string;
  lateQueueCount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  aiStyleNote?: string;
  createdAt: string;
}

export type FaceShapeType = 'Oval' | 'Bulat' | 'Kotak' | 'Diamond' | 'Hati' | 'Oblong';

export interface HairstyleRecommendation {
  id: string;
  name: string;
  subtitle: string;
  faceShapes: FaceShapeType[];
  matchScoreByShape: Partial<Record<FaceShapeType, number>>;
  description: string;
  barberNote: string;
  maintenanceLevel: 'Mudah' | 'Sedang' | 'Rutin';
  recommendedServiceId: string;
  image: string;
}

export type CrowdLevel = 'Sepi' | 'Sedang' | 'Ramai';

export interface QueueStats {
  activeCount: number;
  servingCount: number;
  waitingCount: number;
  estimatedWaitMinutes: number;
  crowdLevel: CrowdLevel;
  todayBookingsCount: number;
  todayRevenue: number;
}
