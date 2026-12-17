import type { FaceShapeType, HairstyleRecommendation } from './types';

export const FACE_SHAPE_DETAILS: Record<
  FaceShapeType,
  {
    title: string;
    ratioNote: string;
    summary: string;
    goldenAdvice: string;
  }
> = {
  Oval: {
    title: 'Bentuk Wajah Oval (Proporsional)',
    ratioNote: 'Panjang wajah ≈ 1.4x lebar tulang pipi, garis rahang melengkung halus.',
    summary:
      'Bentuk wajah paling fleksibel dengan keseimbangan simetris antara dahi, tulang pipi, dan rahang.',
    goldenAdvice:
      'Hampir semua potongan presisi cocok; hindari poni terlalu berat yang menutupi struktur dahi alami.',
  },
  Bulat: {
    title: 'Bentuk Wajah Bulat (Soft Contour)',
    ratioNote: 'Panjang dan lebar wajah hampir setara dengan pipi penuh.',
    summary:
      'Memerlukan volume vertikal di bagian atas dan sisi samping yang tipis (taper/fade) untuk memberi ilusi wajah lebih tirus.',
    goldenAdvice:
      'Pilih gaya dengan tekstur tinggi atau quiff vertikal dan garis fade bersih di pelipis.',
  },
  Kotak: {
    title: 'Bentuk Wajah Kotak (Strong Jawline)',
    ratioNote: 'Lebar dahi, tulang pipi, dan sudut rahang tegas hampir sejajar.',
    summary:
      'Struktur rahang maskulin sangat kuat; sangat cocok dengan potongan klasik terstruktur maupun crop modern.',
    goldenAdvice:
      'Pertahankan sisi yang rapi dengan fade bertahap agar karakter rahang tetap menonjol elegan.',
  },
  Diamond: {
    title: 'Bentuk Wajah Diamond (High Cheekbones)',
    ratioNote: 'Tulang pipi paling lebar dengan dahi dan dagu yang lebih ramping.',
    summary:
      'Tulang pipi tegas memberi kesan tajam; butuh sedikit tekstur di area dahi untuk menyeimbangkan proporsi.',
    goldenAdvice:
      'Textured fringe atau side-swept crop sangat ideal untuk menambah lebar visual di bagian atas.',
  },
  Hati: {
    title: 'Bentuk Wajah Hati (Heart Shape)',
    ratioNote: 'Dahi lebih lebar dibandingkan dagu yang meruncing halus.',
    summary:
      'Dahi dominan perlu diseimbangkan dengan panjang medium atau volume natural yang tidak terlalu kaku di samping.',
    goldenAdvice:
      'Hindari sisi yang terlalu cepak ekstrem; low taper fade dengan tekstur jatuh natural sangat serasi.',
  },
  Oblong: {
    title: 'Bentuk Wajah Panjang / Oblong',
    ratioNote: 'Panjang wajah > 1.55x lebar wajah dengan garis pipi lurus.',
    summary:
      'Membutuhkan potongan dengan keseimbangan horizontal agar wajah tidak terlihat semakin memanjang.',
    goldenAdvice:
      'Pilih French Crop atau Classic Side Part dengan volume sedang dan poni bertekstur.',
  },
};

export const HAIRSTYLE_CATALOG: HairstyleRecommendation[] = [
  {
    id: 'hs-textured-crop',
    name: 'Textured Crop with Low Fade',
    subtitle: 'Modern Precision · Poni Bertekstur',
    faceShapes: ['Oval', 'Kotak', 'Diamond', 'Oblong'],
    matchScoreByShape: {
      Oval: 98,
      Kotak: 94,
      Diamond: 95,
      Oblong: 93,
      Bulat: 82,
      Hati: 86,
    },
    description:
      'Potongan pendek di bagian atas dengan layer bertekstur tajam dan gradasi low fade yang bersih di pelipis serta tengkuk.',
    barberNote:
      'Gunakan matte clay sedikit saja pada rambut kering untuk menonjolkan tekstur crop tanpa kilap berlebih.',
    maintenanceLevel: 'Mudah',
    recommendedServiceId: 'svc-precision-cut',
    image: '/images/style-textured-crop.jpg',
  },
  {
    id: 'hs-modern-quiff',
    name: 'Modern Volume Quiff with Mid Fade',
    subtitle: 'Dynamic Lift · Volume Vertikal',
    faceShapes: ['Bulat', 'Oval', 'Kotak', 'Hati'],
    matchScoreByShape: {
      Bulat: 97,
      Oval: 95,
      Kotak: 92,
      Hati: 90,
      Diamond: 87,
      Oblong: 78,
    },
    description:
      'Memberikan elevasi vertikal di area depan untuk memperpanjang siluet wajah sekaligus menjaga area pelipis tetap ramping.',
    barberNote:
      'Blow-dry ke arah atas-belakang dengan sisir bulat, lalu kunci dengan sea salt spray dan pomade matte.',
    maintenanceLevel: 'Sedang',
    recommendedServiceId: 'svc-complete-package',
    image: '/images/style-modern-quiff.jpg',
  },
  {
    id: 'hs-classic-side-part',
    name: 'Classic Side Part with Low Skin Fade',
    subtitle: 'Sartorial Gentleman · Belahan Rapi',
    faceShapes: ['Oval', 'Kotak', 'Oblong', 'Hati'],
    matchScoreByShape: {
      Oval: 96,
      Kotak: 97,
      Oblong: 92,
      Hati: 93,
      Diamond: 89,
      Bulat: 84,
    },
    description:
      'Siluet gentleman abadi dengan belahan samping presisi dan skin fade halus yang membingkai garis rahang secara elegan.',
    barberNote:
      'Ideal dipadukan dengan water-based pomade untuk tampilan profesional di kantor maupun acara formal.',
    maintenanceLevel: 'Mudah',
    recommendedServiceId: 'svc-precision-cut',
    image: '/images/style-side-part.jpg',
  },
  {
    id: 'hs-french-taper',
    name: 'Textured French Crop & Taper Fade',
    subtitle: 'Effortless Edge · Taper Alami',
    faceShapes: ['Diamond', 'Hati', 'Oblong', 'Oval'],
    matchScoreByShape: {
      Diamond: 96,
      Hati: 95,
      Oblong: 94,
      Oval: 93,
      Bulat: 80,
      Kotak: 88,
    },
    description:
      'Kombinasi poni depan bertekstur ringan dengan taper fade halus di sekitar telinga untuk menyeimbangkan dahi dan tulang pipi.',
    barberNote:
      'Potongan aman untuk rambut lurus hingga bergelombang ringan; rapikan taper setiap 2–3 minggu.',
    maintenanceLevel: 'Mudah',
    recommendedServiceId: 'svc-precision-cut',
    image: '/images/hero-portrait.jpg',
  },
  {
    id: 'hs-executive-beard',
    name: 'Executive Crop & Sculpted Beard',
    subtitle: 'Complete Grooming · Rahang Tegas',
    faceShapes: ['Bulat', 'Kotak', 'Oval', 'Diamond'],
    matchScoreByShape: {
      Bulat: 95,
      Kotak: 96,
      Oval: 94,
      Diamond: 91,
      Hati: 88,
      Oblong: 83,
    },
    description:
      'Memadukan potongan atas berstruktur dengan trimming jenggot presisi untuk mempertegas kontur dagu dan rahang.',
    barberNote:
      'Disarankan mengambil Complete Gentleman Package untuk mendapatkan hot towel beard sculpt sekaligus haircut.',
    maintenanceLevel: 'Rutin',
    recommendedServiceId: 'svc-complete-package',
    image: '/images/style-beard-sculpt.jpg',
  },
];

/**
 * 4.6.3-a & 4.6.3-b: Pencocokan kategori bentuk wajah dengan gaya rambut + indikator tingkat kecocokan.
 */
export function matchHairstylesByFaceShape(shape: FaceShapeType): Array<
  HairstyleRecommendation & { matchScore: number }
> {
  return HAIRSTYLE_CATALOG.map((style) => ({
    ...style,
    matchScore: style.matchScoreByShape[shape] ?? 85,
  }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);
}
