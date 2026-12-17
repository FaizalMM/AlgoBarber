'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Camera, Lock, RefreshCw, Upload } from 'lucide-react';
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
  { label: 'Oval', src: '/images/sample-oval.jpg', hint: 'Oval' },
  { label: 'Kotak', src: '/images/hero-portrait.jpg', hint: 'Kotak' },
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
  const scanInFlightRef = useRef(false);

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

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);

    if (landmarks[0] && landmarks[1]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[0].x * w, landmarks[0].y * h);
      ctx.lineTo(landmarks[1].x * w, landmarks[1].y * h);
      ctx.stroke();
    }

    if (landmarks[2] && landmarks[3]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[2].x * w, landmarks[2].y * h);
      ctx.lineTo(landmarks[3].x * w, landmarks[3].y * h);
      ctx.stroke();
    }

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

    landmarks.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });
  };

  const runScan = async (
    sourceEl?: HTMLImageElement | HTMLVideoElement | null,
    hint?: FaceShapeType
  ) => {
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
      setCameraError('Centang persetujuan kamera di bawah sebelum mengaktifkan kamera.');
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
        'Kamera tidak tersedia atau izin ditolak. Gunakan Upload Foto atau Sampel.'
      );
    }
  };

  const captureFromCamera = () => {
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
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-3 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
              AI Face Scan & Rekomendasi Gaya
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Deteksi bentuk wajah berjalan 100% di browser Anda tanpa menyimpan foto ke server.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            Privasi lokal terjaga
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left: Viewport & Controls */}
          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
                <span className="font-medium text-zinc-900">
                  {scanning ? 'Menganalisis wajah...' : `Terdeteksi: ${selectedShape}`}
                </span>
                {analysis && (
                  <span className="tabular-nums">{analysis.confidence}% akurat</span>
                )}
              </div>

              <div className="relative aspect-[4/4.3] overflow-hidden rounded-lg bg-stone-100">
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
              </div>

              {cameraError && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {cameraError}
                </p>
              )}

              <div className="mt-3 grid grid-cols-2 gap-2">
                {cameraActive ? (
                  <button
                    type="button"
                    onClick={captureFromCamera}
                    className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 py-2 text-xs font-medium text-white"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Ambil Foto & Analisis
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Kamera
                    </button>
                    <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white py-2 text-xs font-medium text-zinc-800 hover:border-zinc-900">
                      <Upload className="h-3.5 w-3.5" />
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

              <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-zinc-600">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => {
                    setPrivacyConsent(e.target.checked);
                    setCameraError('');
                  }}
                  className="h-3.5 w-3.5 accent-zinc-900"
                />
                Izinkan akses kamera lokal (foto tidak diunggah)
              </label>

              <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                <span className="text-zinc-400">Sampel potret:</span>
                <div className="flex items-center gap-1.5">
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
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                        inputMode === 'sample' && previewSrc === s.src
                          ? 'bg-zinc-900 text-white'
                          : 'bg-stone-100 text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => runScan(imgRef.current, sampleHint)}
                    title="Scan Ulang"
                    className="rounded-md p-1.5 text-zinc-400 hover:bg-stone-100 hover:text-zinc-900"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Manual Face Shape Selection */}
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs font-medium text-zinc-900">
                Pilih Bentuk Wajah Manual
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {ALL_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => setSelectedShape(shape)}
                    className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                      selectedShape === shape
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-stone-200 text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Results & Recommendations */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold text-zinc-900">
                  {shapeDetail.title}
                </h2>
                {analysis && (
                  <span className="text-xs text-zinc-500 tabular-nums">
                    Rasio P/L {analysis.metrics.lengthToWidth} · Golden Index{' '}
                    {analysis.goldenRatioScore}/100
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                {shapeDetail.summary}
              </p>
              <p className="mt-3 rounded-lg bg-[#faf9f7] px-3.5 py-2.5 text-xs text-zinc-700">
                <strong className="text-zinc-900">Saran Barber:</strong>{' '}
                {shapeDetail.goldenAdvice}
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-zinc-900">
                Rekomendasi Gaya untuk Wajah {selectedShape}
              </h3>

              <div className="space-y-3">
                {recommendations.map((style) => (
                  <div
                    key={style.id}
                    className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row"
                  >
                    <img
                      src={style.image}
                      alt={style.name}
                      className="h-36 w-full shrink-0 rounded-lg object-cover object-top sm:h-32 sm:w-28"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-semibold text-zinc-900">
                              {style.name}
                            </h4>
                            <p className="text-xs text-zinc-400">{style.subtitle}</p>
                          </div>
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-zinc-800 tabular-nums">
                            {style.matchScore}% cocok
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                          {style.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
                        <span className="text-[11px] text-zinc-400">
                          Perawatan: {style.maintenanceLevel}
                        </span>
                        <Link
                          href={`/booking?service=${style.recommendedServiceId}&style=${encodeURIComponent(
                            `${style.name} (${selectedShape} - ${style.matchScore}% Match)`
                          )}`}
                          className="text-xs font-medium text-zinc-900 hover:underline"
                        >
                          Booking gaya ini →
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
