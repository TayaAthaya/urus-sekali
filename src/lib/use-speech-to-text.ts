'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseSpeechToTextOptions {
  onTranskrip: (teksLengkap: string) => void;
}

interface UseSpeechToTextResult {
  didukung: boolean;
  sedangMerekam: boolean;
  sedangMemproses: boolean;
  pesanError: string | null;
  mulai: (teksAwal: string) => void;
  berhenti: () => void;
  resetError: () => void;
}

interface TranscribeApiResponse {
  teks?: string;
  error?: string;
}

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike | undefined;
}

interface BrowserSpeechRecognitionEvent {
  readonly results: SpeechRecognitionResultListLike;
}

interface BrowserSpeechRecognitionErrorEvent {
  readonly error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: BrowserSpeechRecognitionConstructor;
  webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
}

interface NavigatorBrandEntry {
  brand: string;
  version: string;
}

interface NavigatorWithChromeHints extends Navigator {
  userAgentData?: {
    brands?: NavigatorBrandEntry[];
  };
  brave?: unknown;
}

const DURASI_MAKS_MS = 60_000;

function ambilSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function deteksiGoogleChrome(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as NavigatorWithChromeHints;

  // Brave sengaja menyamar sebagai Chrome di userAgent dan userAgentData
  if (nav.brave !== undefined) return false;

  const brands = nav.userAgentData?.brands;
  if (Array.isArray(brands) && brands.length > 0) {
    const namaBrands = brands.map((b) => b.brand);
    const adalahChrome = namaBrands.includes('Google Chrome');
    const browserLain = namaBrands.some(
      (b) =>
        b.includes('Edge') ||
        b.includes('Opera') ||
        b.includes('Brave') ||
        b.includes('Vivaldi')
    );
    return adalahChrome && !browserLain;
  }

  const ua = nav.userAgent;
  const bukanChromeLain =
    /Edg\/|EdgA\/|OPR\/|Opera|Vivaldi|YaBrowser|SamsungBrowser|DuckDuckGo|UCBrowser|CriOS\//i.test(
      ua
    );
  const punyaChrome = /Chrome\//i.test(ua);
  const vendorGoogle = /Google Inc/i.test(nav.vendor ?? '');

  return punyaChrome && vendorGoogle && !bukanChromeLain;
}

function pakaiWebSpeechBawaan(): boolean {
  return deteksiGoogleChrome() && ambilSpeechRecognitionConstructor() !== null;
}

function gabungkanTranskrip(teksAwal: string, teksBaru: string): string {
  const bersihBaru = teksBaru.trim();
  if (!bersihBaru) return teksAwal;
  return teksAwal ? `${teksAwal} ${bersihBaru}` : bersihBaru;
}

function pilihMimeTypeAudio(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const kandidat = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const tipe of kandidat) {
    if (MediaRecorder.isTypeSupported(tipe)) {
      return tipe;
    }
  }
  return '';
}

function blobKeBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Gagal membaca rekaman audio.'));
        return;
      }
      const koma = reader.result.indexOf(',');
      resolve(koma >= 0 ? reader.result.slice(koma + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca rekaman audio.'));
    reader.readAsDataURL(blob);
  });
}

export function useSpeechToText({
  onTranskrip,
}: UseSpeechToTextOptions): UseSpeechToTextResult {
  const [didukung, setDidukung] = useState(false);
  const [sedangMerekam, setSedangMerekam] = useState(false);
  const [sedangMemproses, setSedangMemproses] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const dihentikanManualRef = useRef<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const teksAwalRef = useRef<string>('');
  const onTranskripRef = useRef(onTranskrip);
  onTranskripRef.current = onTranskrip;

  const bersihkanTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const bersihkanStream = useCallback(() => {
    bersihkanTimer();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, [bersihkanTimer]);

  useEffect(() => {
    const punyaMediaRecorder =
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== 'undefined';

    setDidukung(pakaiWebSpeechBawaan() || punyaMediaRecorder);

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Abaikan saat unmount
        }
        recognitionRef.current = null;
      }
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Abaikan saat unmount
        }
      }
      recorderRef.current = null;
      bersihkanStream();
    };
  }, [bersihkanStream]);

  const berhenti = useCallback(() => {
    dihentikanManualRef.current = true;

    const recognition = recognitionRef.current;
    if (recognition) {
      bersihkanTimer();
      try {
        recognition.stop();
      } catch {
        recognitionRef.current = null;
        setSedangMerekam(false);
      }
      return;
    }

    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        bersihkanStream();
        setSedangMerekam(false);
      }
    } else {
      bersihkanStream();
      setSedangMerekam(false);
    }
  }, [bersihkanStream, bersihkanTimer]);

  const mulaiWebSpeech = useCallback(
    (SpeechRecognitionCtor: BrowserSpeechRecognitionConstructor) => {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'id-ID';
      recognition.continuous = true;
      recognition.interimResults = true;
      dihentikanManualRef.current = false;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setSedangMerekam(true);
        timerRef.current = window.setTimeout(() => {
          if (recognitionRef.current) {
            dihentikanManualRef.current = true;
            try {
              recognitionRef.current.stop();
            } catch {
              recognitionRef.current = null;
              setSedangMerekam(false);
            }
          }
        }, DURASI_MAKS_MS);
      };

      recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
        let hasilFinal = '';
        let hasilSementara = '';

        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i];
          const teks = item?.[0]?.transcript ?? '';
          if (!teks) continue;
          if (item?.isFinal) {
            hasilFinal += `${teks} `;
          } else {
            hasilSementara += teks;
          }
        }

        const teksGabunganSesi = `${hasilFinal}${hasilSementara}`
          .replace(/\s+/g, ' ')
          .trim();

        if (teksGabunganSesi) {
          onTranskripRef.current(
            gabungkanTranskrip(teksAwalRef.current, teksGabunganSesi)
          );
        }
      };

      recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
        bersihkanTimer();
        recognitionRef.current = null;
        setSedangMerekam(false);

        if (event.error === 'aborted' && dihentikanManualRef.current) {
          return;
        }

        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          setPesanError(
            'Izin mikrofon ditolak. Aktifkan izin mikrofon di pengaturan browser Anda.'
          );
        } else if (event.error === 'audio-capture') {
          setPesanError('Mikrofon tidak ditemukan pada perangkat ini.');
        } else if (event.error === 'no-speech') {
          setPesanError(
            'Suara belum terdengar jelas. Coba bicara lebih dekat ke mikrofon lalu ulangi.'
          );
        } else if (event.error === 'network') {
          setPesanError(
            'Koneksi ke layanan suara browser terganggu. Periksa internet Anda lalu coba lagi.'
          );
        } else {
          setPesanError('Rekaman suara terhenti. Silakan coba lagi.');
        }
      };

      recognition.onend = () => {
        bersihkanTimer();
        recognitionRef.current = null;
        setSedangMerekam(false);
      };

      try {
        recognition.start();
      } catch {
        bersihkanTimer();
        recognitionRef.current = null;
        setSedangMerekam(false);
        setPesanError(
          'Tidak dapat memulai pengenalan suara. Pastikan mikrofon tidak sedang dipakai aplikasi lain.'
        );
      }
    },
    [bersihkanTimer]
  );

  const mulai = useCallback(
    (teksAwal: string) => {
      if (sedangMerekam || sedangMemproses) return;

      setPesanError(null);
      teksAwalRef.current = teksAwal.trim();

      // Di Google Chrome, gunakan Web Speech API bawaan browser tanpa memanggil Gemini API
      if (deteksiGoogleChrome()) {
        const SpeechRecognitionCtor = ambilSpeechRecognitionConstructor();
        if (SpeechRecognitionCtor) {
          mulaiWebSpeech(SpeechRecognitionCtor);
          return;
        }
      }

      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        setPesanError(
          'Browser ini belum mendukung rekaman mikrofon. Silakan ketik langsung di kolom cerita.'
        );
        return;
      }

      chunksRef.current = [];

      void navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          streamRef.current = stream;
          const mimeDipilih = pilihMimeTypeAudio();
          const recorder = mimeDipilih
            ? new MediaRecorder(stream, { mimeType: mimeDipilih })
            : new MediaRecorder(stream);

          recorderRef.current = recorder;

          recorder.ondataavailable = (event: BlobEvent) => {
            if (event.data && event.data.size > 0) {
              chunksRef.current.push(event.data);
            }
          };

          recorder.onerror = () => {
            bersihkanStream();
            recorderRef.current = null;
            setSedangMerekam(false);
            setPesanError('Rekaman suara terhenti. Silakan coba lagi.');
          };

          recorder.onstop = () => {
            const tipeAktual =
              recorder.mimeType || mimeDipilih || 'audio/webm';
            const rekamanBlob = new Blob(chunksRef.current, {
              type: tipeAktual,
            });
            chunksRef.current = [];
            recorderRef.current = null;
            bersihkanStream();
            setSedangMerekam(false);

            if (rekamanBlob.size < 1000) {
              setPesanError(
                'Rekaman terlalu singkat. Tekan tombol, bicara beberapa detik, lalu tekan Berhenti.'
              );
              return;
            }

            setSedangMemproses(true);
            void blobKeBase64(rekamanBlob)
              .then((audioBase64) =>
                fetch('/api/transcribe-audio', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    audioBase64,
                    mimeType: tipeAktual,
                  }),
                })
              )
              .then(async (res) => {
                const json = (await res.json()) as TranscribeApiResponse;
                if (!res.ok || !json.teks) {
                  setPesanError(
                    json.error ??
                      'Suara belum dapat dikenali. Coba ulangi dengan suara lebih jelas.'
                  );
                  return;
                }
                onTranskripRef.current(
                  gabungkanTranskrip(teksAwalRef.current, json.teks)
                );
              })
              .catch(() => {
                setPesanError(
                  'Gagal mengirim rekaman suara. Periksa koneksi Anda lalu coba lagi.'
                );
              })
              .finally(() => {
                setSedangMemproses(false);
              });
          };

          recorder.start();
          setSedangMerekam(true);

          timerRef.current = window.setTimeout(() => {
            if (
              recorderRef.current &&
              recorderRef.current.state !== 'inactive'
            ) {
              recorderRef.current.stop();
            }
          }, DURASI_MAKS_MS);
        })
        .catch((err: unknown) => {
          bersihkanStream();
          setSedangMerekam(false);
          const namaError = err instanceof DOMException ? err.name : '';
          if (namaError === 'NotAllowedError' || namaError === 'SecurityError') {
            setPesanError(
              'Izin mikrofon ditolak. Aktifkan izin mikrofon di pengaturan browser Anda.'
            );
          } else if (namaError === 'NotFoundError') {
            setPesanError('Mikrofon tidak ditemukan pada perangkat ini.');
          } else {
            setPesanError(
              'Tidak dapat mengakses mikrofon. Pastikan tidak sedang dipakai aplikasi lain.'
            );
          }
        });
    },
    [bersihkanStream, mulaiWebSpeech, sedangMemproses, sedangMerekam]
  );

  const resetError = useCallback(() => {
    setPesanError(null);
  }, []);

  return {
    didukung,
    sedangMerekam,
    sedangMemproses,
    pesanError,
    mulai,
    berhenti,
    resetError,
  };
}
