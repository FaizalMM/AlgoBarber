import fs from 'fs';
import path from 'path';
import { hashPassword } from './auth';
import { getTodayIsoDate } from './booking-logic';
import type { BarbershopProfile, Booking, Service, User } from './types';

export interface DatabaseSchema {
  users: User[];
  services: Service[];
  profile: BarbershopProfile;
  bookings: Booking[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'algobarber-db.json');

function buildInitialData(): DatabaseSchema {
  const today = getTodayIsoDate();
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().slice(0, 10);

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().slice(0, 10);

  return {
    users: [
      {
        id: 'usr-admin-1',
        name: 'Arhab & Master Barber',
        email: 'admin@algobarber.id',
        phone: '081234560001',
        passwordHash: hashPassword('admin123'),
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr-pelanggan-1',
        name: 'Andi Pratama',
        email: 'andi@algobarber.id',
        phone: '081298765432',
        passwordHash: hashPassword('pelanggan123'),
        role: 'pelanggan',
        createdAt: new Date().toISOString(),
      },
    ],
    services: [
      {
        id: 'svc-precision-cut',
        name: 'Signature Precision Cut',
        category: 'Haircut',
        description:
          'Potong rambut presisi disesuaikan dengan bentuk wajah & tekstur rambut, termasuk konsultasi AI, cuci rambut, dan styling akhir.',
        price: 75000,
        durationMinutes: 45,
        image: '/images/style-textured-crop.jpg',
        features: [
          'Konsultasi gaya & bentuk wajah personal',
          'Precision scissor & clipper fade work',
          'Hair wash dengan tonik menyegarkan',
          'Blow dry & matte clay/pomade styling',
        ],
        isPopular: false,
        isActive: true,
      },
      {
        id: 'svc-beard-sculpt',
        name: 'Beard Grooming & Sculpt',
        category: 'Beard',
        description:
          'Perawatan kumis dan jenggot menggunakan handuk hangat aromaterapi, pisau cukur presisi, dan beard oil premium.',
        price: 50000,
        durationMinutes: 30,
        image: '/images/style-beard-sculpt.jpg',
        features: [
          'Kompres handuk hangat aromaterapi',
          'Garis rahang simetris dengan straight razor',
          'Aftershave balm anti-iritasi',
          'Finishing organic beard oil',
        ],
        isPopular: false,
        isActive: true,
      },
      {
        id: 'svc-complete-package',
        name: 'Complete Gentleman Package',
        category: 'Package',
        description:
          'Paket perawatan lengkap: Signature Precision Cut, Beard Sculpt, relaksasi pijat kepala, dan hair tonic spa.',
        price: 115000,
        durationMinutes: 75,
        image: '/images/style-modern-quiff.jpg',
        features: [
          'Semua benefit Signature Precision Cut',
          'Beard Grooming & Hot Towel Shave',
          'Pijat relaksasi kepala & bahu 10 menit',
          'Complimentary espresso / cold brew',
        ],
        isPopular: true,
        isActive: true,
      },
      {
        id: 'svc-classic-styling',
        name: 'Executive Wash & Styling',
        category: 'Treatment',
        description:
          'Cuci rambut menyegarkan dan penataan rambut cepat sebelum rapat penting atau acara malam.',
        price: 45000,
        durationMinutes: 30,
        image: '/images/style-side-part.jpg',
        features: [
          'Deep scalp cleansing wash',
          'Blow dry bervolume',
          'Styling dengan produk pilihan',
        ],
        isPopular: false,
        isActive: true,
      },
    ],
    profile: {
      name: 'AlgoBarber Studio',
      tagline: 'Smart Barber, Smarter You.',
      description:
        'Barbershop modern yang memadukan seni cukur presisi dengan kecerdasan buatan untuk rekomendasi gaya rambut personal dan sistem antrean tanpa menunggu lama.',
      address: 'Jl. Ketintang Baru Selatan No. 88, Gayungan',
      city: 'Surabaya, Jawa Timur',
      phone: '+62 812-3456-7890',
      email: 'halo@algobarber.id',
      openTime: '09:00',
      closeTime: '21:00',
      openDays: 'Senin – Minggu',
      masterBarber: 'Master Barber Reza & Tim Kelompok 5',
      rating: 4.9,
      reviewCount: 248,
      facilities: [
        '1 Kursi Master Barber (Single-Queue Presisi)',
        'AI Face Scan Mirror Station',
        'High-Speed Wi-Fi & Ruang Tunggu Nyaman',
        'Pembayaran QRIS, Transfer, & E-Wallet',
      ],
    },
    bookings: [
      {
        id: 'bkg-seed-1',
        bookingCode: 'AB-26101',
        userId: 'usr-pelanggan-1',
        customerName: 'Andi Pratama',
        customerPhone: '081298765432',
        source: 'online',
        serviceIds: ['svc-precision-cut'],
        services: [
          {
            id: 'svc-precision-cut',
            name: 'Signature Precision Cut',
            price: 75000,
            durationMinutes: 45,
          },
        ],
        totalDuration: 45,
        totalPrice: 75000,
        date: today,
        startTime: '10:00',
        endTime: '10:45',
        status: 'selesai',
        lateQueueCount: 0,
        paymentMethod: 'QRIS',
        paymentStatus: 'lunas',
        aiStyleNote: 'Textured Crop with Low Fade (Oval - 98% Match)',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'bkg-seed-2',
        bookingCode: 'AB-26102',
        userId: null,
        customerName: 'Bimo Santoso (Walk-in)',
        customerPhone: '081355443322',
        source: 'walk-in',
        serviceIds: ['svc-complete-package'],
        services: [
          {
            id: 'svc-complete-package',
            name: 'Complete Gentleman Package',
            price: 115000,
            durationMinutes: 75,
          },
        ],
        totalDuration: 75,
        totalPrice: 115000,
        date: today,
        startTime: '13:00',
        endTime: '14:15',
        status: 'dilayani',
        lateQueueCount: 0,
        paymentMethod: 'Tunai',
        paymentStatus: 'belum_bayar',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'bkg-seed-3',
        bookingCode: 'AB-26103',
        userId: 'usr-pelanggan-1',
        customerName: 'Andi Pratama',
        customerPhone: '081298765432',
        source: 'online',
        serviceIds: ['svc-beard-sculpt'],
        services: [
          {
            id: 'svc-beard-sculpt',
            name: 'Beard Grooming & Sculpt',
            price: 50000,
            durationMinutes: 30,
          },
        ],
        totalDuration: 30,
        totalPrice: 50000,
        date: today,
        startTime: '15:00',
        endTime: '15:30',
        status: 'menunggu',
        lateQueueCount: 0,
        paymentMethod: 'QRIS',
        paymentStatus: 'menunggu_verifikasi',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'bkg-seed-4',
        bookingCode: 'AB-26104',
        userId: null,
        customerName: 'Kevin Sanjaya',
        customerPhone: '085677889900',
        source: 'online',
        serviceIds: ['svc-precision-cut', 'svc-beard-sculpt'],
        services: [
          {
            id: 'svc-precision-cut',
            name: 'Signature Precision Cut',
            price: 75000,
            durationMinutes: 45,
          },
          {
            id: 'svc-beard-sculpt',
            name: 'Beard Grooming & Sculpt',
            price: 50000,
            durationMinutes: 30,
          },
        ],
        totalDuration: 75,
        totalPrice: 125000,
        date: today,
        startTime: '16:00',
        endTime: '17:15',
        status: 'menunggu',
        lateQueueCount: 1,
        paymentMethod: 'E-Wallet',
        paymentStatus: 'lunas',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'bkg-seed-5',
        bookingCode: 'AB-26099',
        userId: 'usr-pelanggan-1',
        customerName: 'Andi Pratama',
        customerPhone: '081298765432',
        source: 'online',
        serviceIds: ['svc-complete-package'],
        services: [
          {
            id: 'svc-complete-package',
            name: 'Complete Gentleman Package',
            price: 115000,
            durationMinutes: 75,
          },
        ],
        totalDuration: 75,
        totalPrice: 115000,
        date: yesterday,
        startTime: '17:00',
        endTime: '18:15',
        status: 'selesai',
        lateQueueCount: 0,
        paymentMethod: 'Transfer Bank',
        paymentStatus: 'lunas',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'bkg-seed-6',
        bookingCode: 'AB-26105',
        userId: null,
        customerName: 'Rafi Ramadhan',
        customerPhone: '081900112233',
        source: 'online',
        serviceIds: ['svc-precision-cut'],
        services: [
          {
            id: 'svc-precision-cut',
            name: 'Signature Precision Cut',
            price: 75000,
            durationMinutes: 45,
          },
        ],
        totalDuration: 45,
        totalPrice: 75000,
        date: tomorrow,
        startTime: '11:00',
        endTime: '11:45',
        status: 'menunggu',
        lateQueueCount: 0,
        paymentMethod: 'QRIS',
        paymentStatus: 'lunas',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = buildInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw) as DatabaseSchema;
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}
