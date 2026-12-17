'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Lock,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { analyzeFaceClientSide, type FaceAnalysisResult } from '@/lib/face-detector';
import { FACE_SHAPE_DETAILS, matchHairstylesByFaceShape } from '@/lib/hairstyle-catalog';
import type { FaceShapeType } from '@/lib/types';

const ALL_SHAPES: FaceShapeType[] = ['Oval', 'Bulat', 'Kotak', 'Diamond', 'Hati', 'Oblong'];

const SAMPLE_PORTRAITS: Array<{
  label: string;
  src: string;
  hint: FaceShapeType;
}> = [
  { label: 'Sampel Wajah Oval', src: '/images/sample-oval.jpg', hint: 'Oval' },
  { label: 'Sampel Wajah Kotak', src: '/images/hero-portrait.jpg', hint: 'Kotak' },
];

export default function AiHairstylePage() {
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [inputMode, setInputMode] = useState<'sample' | 'upload' | 'camera'>('sample');
  const [previewSrc, setPreviewSrc] = useState<string>('/images/sample-oval.jpg');
  const [sampleHint, setSampleHint] = useState<FaceShapeType | undefined>('Oval');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const [scanning, setScanning] = useState(false);
  const [analysis, setAnalysis] = useState<FaceAnalysisResult | null>(null);
  const [selectedShape, setSelectedShape] = useState<FaceShapeType>('Oval');

  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const drawLandmarks = (landmarks?: Array<{ x: number; y: number }>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!landmarks || landmarks.length === 0) return;

    const w = canvas.width;
    const h = canvas.height;

    // Draw facial contour guides
    ctx.strokeStyle = 'rgba(194, 155, 97, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);

    // Forehead to chin axis
    if (landmarks[0] && landmarks[1]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[0].x * w, landmarks[0].y * h);
      ctx.lineTo(landmarks[1].x * w, landmarks[1].y * h);
      ctx.stroke();
    }

    // Cheekbone horizontal axis
    if (landmarks[2] && landmarks[3]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[2].x * w, landmarks[2].y * h);
      ctx.lineTo(landmarks[3].x * w, landmarks[3].y * h);
      ctx.stroke();
    }

    // Jawline contour
    if (landmarks[2] && landmarks[6] && landmarks[1] && landmarks[7] && landmarks[3]) {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(landmarks[2].x * w, landmarks[2].y * h);
      ctx.lineTo(landmarks[6].x * w, landmarks[6].y * h);
      ctx.lineTo(landmarks[1].x * w, landmarks[1].y * h);
      ctx.lineTo(landmarks[7].x * w, landmarks[7].y * h);
      ctx.lineTo(landmarks[3].x * w, landmarks[3].y * h);
      ctx.stroke();
    }

    // Key landmark dots
    landmarks.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f7f3ec';
      ctx.fill();
      ctx.strokeStyle = '#c29b61';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  };

  const scanInFlightRef = useRef(false);

  const runScan = async (sourceEl?: HTMLImageElement | HTMLVideoElement | null, hint?: FaceShapeType) => {
    const target = sourceEl || imgRef.current;
    if (!target || scanInFlightRef.current) return;
    scanInFlightRef.current = true;
    setScanning(true);
    try {
      const result = await analyzeFaceClientSide(target, hint);
      setAnalysis(result);
      setSelectedShape(result.shape);
      drawLandmarks(result.landmarks);
    } finally {
      scanInFlightRef.current = false;
      setScanning(false);
    }
  };

  useEffect(() => {
    // Run initial scan if the cached sample image loaded before hydration
    const timer = setTimeout(() => {
      if (imgRef.current && imgRef.current.complete && !analysis) {
        runScan(imgRef.current, 'Oval');
      }
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCamera = async () => {
    if (!privacyConsent) {
      setCameraError('Centang persetujuan privasi kamera terlebih dahulu.');
      return;
    }
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
      });
      streamRef.current = stream;
      setInputMode('camera');
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch {
      setCameraError(
        'Kamera tidak tersedia atau izin ditolak browser. Gunakan Upload Foto atau Sampel Potret.'
      );
    }
  };

  const captureFromCamera = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const snap = document.createElement('canvas');
    snap.width = video.videoWidth || 640;
    snap.height = video.videoHeight || 640;
    const ctx = snap.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, snap.width, snap.height);
      const dataUrl = snap.toDataURL('image/jpeg', 0.9);
      stopCamera();
      setPreviewSrc(dataUrl);
      setSampleHint(undefined);
      setInputMode('upload');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const url = URL.createObjectURL(file);
    setPreviewSrc(url);
    setSampleHint(undefined);
    setInputMode('upload');
  };

  const recommendations = useMemo(
    () => matchHairstylesByFaceShape(selectedShape),
    [selectedShape]
  );

  const shapeDetail = FACE_SHAPE_DETAILS[selectedShape];

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f3ec]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Header matching Image 1 */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#e4ddd1] pb-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#efe8dc] px-3 py-1 text-[11px] font-bold tracking-wider text-[#a67f45] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              AI Hairstyle Recommendation
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#171412] sm:text-4xl">
              AI Face Scan & Simulasi Gaya Rambut
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#6b6359]">
              Teknologi deteksi geometri wajah langsung di perangkat Anda untuk mencocokkan
              potongan rambut terbaik dari katalog AlgoBarber.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            <Lock className="h-4 w-4 shrink-0" />
            <span>100% Client-Side Privacy · Foto tidak diunggah ke server</span>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Panel: Camera / Photo Scan + Landmarks + Manual Override */}
          <div className="space-y-5 lg:col-span-5">
            {/* Privacy Consent Card (3.4-a & 4.6.1-a) */}
            <div className="rounded-3xl border border-[#e4ddd1] bg-white p-5 shadow-xs">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#a67f45]" />
                <div className="flex-1">
                  <h2 className="text-sm font-bold text-[#171412]">
                    Persetujuan Kamera & Privasi Wajah (3.4-a)
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6b6359]">
                    Pemrosesan titik landmark wajah dilakukan lokal di memori browser Anda.
                    Tidak ada gambar wajah yang dikirim atau disimpan ke database server.
                  </p>
                  <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#171412]">
                    <input
                      type="checkbox"
                      checked={privacyConsent}
                      onChange={(e) => {
                        setPrivacyConsent(e.target.checked);
                        setCameraError('');
                      }}
                      className="h-4 w-4 accent-[#171412]"
                    />
                    Saya menyetujui akses kamera/foto lokal untuk analisis bentuk wajah
                  </label>
                </div>
              </div>
            </div>

            {/* Viewport */}
            <div className="overflow-hidden rounded-3xl border border-[#d6ccbc] bg-[#171412] p-4 text-white shadow-xl">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#c29b61]">
                  <ScanFace className="h-4 w-4" />
                  {scanning
                    ? 'Menganalisis Geometri Wajah...'
                    : `Bentuk Wajah: ${selectedShape}`}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-[#e5ddd2]">
                  {analysis?.engine === 'mediapipe-wasm'
                    ? 'MediaPipe FaceMesh'
                    : 'Local Geometry'}
                </span>
              </div>

              <div className="relative aspect-[4/4.3] overflow-hidden rounded-2xl bg-[#24201c]">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    ref={imgRef}
                    src={previewSrc}
                    alt="Face Scan Preview"
                    onLoad={() => runScan(imgRef.current, sampleHint)}
                    className="h-full w-full object-cover object-top"
                  />
                )}

                <canvas
                  ref={canvasRef}
                  width={400}
                  height={430}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                />

                {analysis && !cameraActive && (
                  <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-xl border border-white/15 bg-[#171412]/80 px-3.5 py-2.5 text-xs backdrop-blur-md">
                    <div>
                      <p className="text-[10px] text-[#c29b61] uppercase">Hasil Deteksi</p>
                      <p className="font-bold text-white">
                        Wajah {selectedShape} ({analysis.confidence}% Akurasi)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-[#bfb5a8]">Golden Index</p>
                      <p className="font-bold text-[#c29b61] tabular-nums">
                        {analysis.goldenRatioScore}/100
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {cameraError && (
                <p className="mt-3 rounded-xl bg-red-950/70 px-3 py-2 text-xs text-red-200">
                  {cameraError}
                </p>
              )}

              {/* Controls */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {cameraActive ? (
                  <button
                    type="button"
                    onClick={captureFromCamera}
                    className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-[#c29b61] px-4 py-2.5 text-xs font-bold text-[#171412] hover:bg-[#d2ad74]"
                  >
                    <Camera className="h-4 w-4" />
                    Ambil Foto & Deteksi Sekarang
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#c29b61] px-3 py-2.5 text-xs font-bold text-[#171412] hover:bg-[#d2ad74]"
                    >
                      <Camera className="h-4 w-4" />
                      Gunakan Kamera
                    </button>
                    <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/20">
                      <Upload className="h-4 w-4" />
                      Upload Foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </>
                )}
              </div>

              {/* Sample Portraits */}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <span className="text-[11px] text-[#b7ada0]">Uji Cepat Sampel:</span>
                <div className="flex gap-2">
                  {SAMPLE_PORTRAITS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => {
                        stopCamera();
                        setInputMode('sample');
                        setPreviewSrc(s.src);
                        setSampleHint(s.hint);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        inputMode === 'sample' && previewSrc === s.src
                          ? 'bg-white text-[#171412]'
                          : 'bg-white/10 text-[#dfd7cc] hover:bg-white/20'
                      }`}
                    >
                      {s.hint}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => runScan(imgRef.current, sampleHint)}
                    title="Scan Ulang"
                    className="rounded-lg bg-white/10 p-1.5 text-[#c29b61] hover:bg-white/20"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4.6.1-c: Opsi Pilih Bentuk Wajah Manual */}
            <div className="rounded-3xl border border-[#e4ddd1] bg-white p-5">
              <p className="text-xs font-bold tracking-wider text-[#a67f45] uppercase">
                Pilih Bentuk Wajah Manual (4.6.1-c)
              </p>
              <p className="mt-1 text-xs text-[#6b6359]">
                Sesuaikan kategori bentuk wajah secara manual jika ingin membandingkan gaya.
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {ALL_SHAPES.map((shape) => {
                  const active = selectedShape === shape;
                  return (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setSelectedShape(shape)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-[#171412] bg-[#171412] text-white'
                          : 'border-[#e4ddd1] bg-[#faf8f4] text-[#171412] hover:border-[#c29b61]'
                      }`}
                    >
                      {shape}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Analysis Result & Matched Hairstyles */}
          <div className="space-y-6 lg:col-span-7">
            {/* Analysis Summary Card */}
            <div className="rounded-3xl border border-[#e4ddd1] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Hasil Analisis Geometri
                  </span>
                  <h2 className="font-display mt-2 text-2xl font-bold text-[#171412]">
                    {shapeDetail.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#a67f45]">
                    {shapeDetail.ratioNote}
                  </p>
                </div>

                {analysis && (
                  <div className="flex gap-3 text-center">
                    <div className="rounded-2xl bg-[#f7f3ec] px-3.5 py-2">
                      <p className="text-[10px] text-[#6b6359]">Rasio P/L</p>
                      <p className="text-sm font-bold text-[#171412] tabular-nums">
                        {analysis.metrics.lengthToWidth}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#f7f3ec] px-3.5 py-2">
                      <p className="text-[10px] text-[#6b6359]">Rahang/Pipi</p>
                      <p className="text-sm font-bold text-[#171412] tabular-nums">
                        {analysis.metrics.jawToCheekbone}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#5c544b]">
                {shapeDetail.summary}
              </p>
              <div className="mt-4 rounded-2xl border border-[#e4ddd1] bg-[#f7f3ec] p-3.5 text-xs text-[#3b352f]">
                <strong className="text-[#171412]">Catatan Master Barber:</strong>{' '}
                {shapeDetail.goldenAdvice}
              </div>
            </div>

            {/* Matched Hairstyle Cards */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#171412]">
                  Rekomendasi Terbaik untuk Bentuk Wajah {selectedShape}
                </h3>
                <span className="text-xs font-semibold text-[#a67f45]">
                  Urutan Tingkat Kecocokan
                </span>
              </div>

              <div className="space-y-4">
                {recommendations.map((style, idx) => (
                  <div
                    key={style.id}
                    className="flex flex-col gap-4 rounded-3xl border border-[#e4ddd1] bg-white p-4 shadow-xs transition hover:border-[#c29b61] sm:flex-row"
                  >
                    <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl sm:h-40 sm:w-36">
                      <img
                        src={style.image}
                        alt={style.name}
                        className="h-full w-full object-cover object-top"
                      />
                      {idx === 0 && (
                        <span className="absolute top-2 left-2 rounded-full bg-[#171412] px-2.5 py-0.5 text-[10px] font-bold text-[#c29b61]">
                          Top Pick
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-semibold text-[#a67f45]">
                              {style.subtitle}
                            </p>
                            <h4 className="text-base font-bold text-[#171412]">
                              {style.name}
                            </h4>
                          </div>
                          <span className="rounded-full bg-[#efe8dc] px-3 py-1 text-xs font-extrabold text-[#7c5a27] tabular-nums">
                            {style.matchScore}% Match
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#6b6359]">
                          {style.description}
                        </p>
                        <p className="mt-2 text-[11px] text-[#3b352f]">
                          <strong>Tips Styling:</strong> {style.barberNote}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#efe8dc] pt-3">
                        <span className="text-[11px] text-[#6b6359]">
                          Perawatan: <strong>{style.maintenanceLevel}</strong>
                        </span>
                        <Link
                          href={`/booking?service=${style.recommendedServiceId}&style=${encodeURIComponent(
                            `${style.name} (${selectedShape} - ${style.matchScore}% Match)`
                          )}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#171412] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2c2723]"
                        >
                          Booking Gaya Ini
                          <ArrowRight className="h-3.5 w-3.5 text-[#c29b61]" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
