import { useEffect, useRef } from 'react';
import { useGameState } from '../context/GameStateContext';

/**
 * Hook custom untuk mensintesis efek suara retro 8-bit menggunakan Web Audio API.
 * Menghasilkan bleeps, chimes, dan fanfare secara prosedural.
 */
export const useSynthAudio = () => {
  const { settings } = useGameState();
  const audioCtxRef = useRef<AudioContext | null>(null);

  /**
   * Menginisialisasi AudioContext secara malas (lazy initialization).
   * Mencegah pemblokiran otomatisasi suara oleh peramban (browser autoplay policy).
   */
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  /**
   * Fungsi inti sintesis suara. Memproduksi urutan nada berdasarkan frekuensi,
   * durasi, dan bentuk gelombang oscillator yang dispesifikasi.
   *
   * @param notes Array objek yang mendefinisikan frekuensi, durasi, dan jenis gelombang nada.
   * @param glide Menentukan apakah nada bertransisi mulus (slide) di antara frekuensi.
   */
  const playSynth = (
    notes: { freq: number; duration: number; type?: OscillatorType }[],
    glide = false
  ) => {
    if (!settings.soundEnabled) return;

    try {
      const ctx = initAudio();
      const now = ctx.currentTime;
      let timeOffset = 0;

      // Membuat node pengatur volume utama (master gain)
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(settings.volume * 0.15, now); // Volume pelan default agar nyaman di telinga
      masterGain.connect(ctx.destination);

      notes.forEach((note, index) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = note.type || 'square';
        osc.connect(gainNode);
        gainNode.connect(masterGain);

        const startTime = now + timeOffset;
        const stopTime = startTime + note.duration;

        if (glide && index > 0 && osc.frequency.linearRampToValueAtTime) {
          osc.frequency.setValueAtTime(notes[index - 1].freq, startTime);
          osc.frequency.linearRampToValueAtTime(note.freq, stopTime);
        } else {
          osc.frequency.setValueAtTime(note.freq, startTime);
        }

        gainNode.gain.setValueAtTime(0.6, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, stopTime - 0.01);

        osc.start(startTime);
        osc.stop(stopTime);

        if (!glide) {
          timeOffset += note.duration * 0.8;
        } else {
          timeOffset += note.duration;
        }
      });
    } catch (e) {
      console.warn('Sintesis audio gagal: ', e);
    }
  };

  /**
   * Memainkan efek suara klik pendek bergaya menu konsol klasik.
   */
  const playClick = () => {
    playSynth([
      { freq: 400, duration: 0.05, type: 'triangle' },
      { freq: 150, duration: 0.04, type: 'triangle' }
    ]);
  };

  /**
   * Memainkan efek suara gemerincing saat karakter mendapatkan poin pengalaman (XP).
   */
  const playXpEarn = () => {
    playSynth([
      { freq: 523.25, duration: 0.08, type: 'square' }, // Nada C5
      { freq: 659.25, duration: 0.12, type: 'square' }  // Nada E5
    ]);
  };

  /**
   * Memainkan melodi kemenangan ceria saat quest berhasil diselesaikan.
   */
  const playQuestComplete = () => {
    playSynth([
      { freq: 523.25, duration: 0.1, type: 'square' },  // C5
      { freq: 783.99, duration: 0.1, type: 'square' },  // G5
      { freq: 1046.50, duration: 0.2, type: 'square' }  // C6
    ]);
  };

  /**
   * Memainkan fanfare akor arpeggio dramatis saat karakter naik level (Level Up).
   */
  const playLevelUp = () => {
    playSynth([
      { freq: 261.63, duration: 0.08, type: 'square' },  // C4
      { freq: 329.63, duration: 0.08, type: 'square' },  // E4
      { freq: 392.00, duration: 0.08, type: 'square' },  // G4
      { freq: 523.25, duration: 0.08, type: 'square' },  // C5
      { freq: 659.25, duration: 0.08, type: 'square' },  // E5
      { freq: 783.99, duration: 0.08, type: 'square' },  // G5
      { freq: 1046.50, duration: 0.3, type: 'square' }   // C6
    ]);
  };

  /**
   * Memainkan efek suara kilau fantastis saat lencana pencapaian (badge) terbuka.
   */
  const playBadgeUnlock = () => {
    playSynth([
      { freq: 392.00, duration: 0.06, type: 'triangle' }, // G4
      { freq: 523.25, duration: 0.06, type: 'triangle' }, // C5
      { freq: 659.25, duration: 0.06, type: 'triangle' }, // E5
      { freq: 783.99, duration: 0.06, type: 'triangle' }, // G5
      { freq: 987.77, duration: 0.06, type: 'triangle' }, // B5
      { freq: 1174.66, duration: 0.25, type: 'square' }   // D6
    ]);
  };

  // Mendengarkan event kustom global dari konteks game untuk memainkan audio secara otomatis
  useEffect(() => {
    const handleSoundEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      const type = customEvent.detail?.type;
      if (type === 'xp') playXpEarn();
      if (type === 'levelUp') playLevelUp();
      if (type === 'badge') playBadgeUnlock();
      if (type === 'quest') playQuestComplete();
    };

    window.addEventListener('rpg-sound-event', handleSoundEvent);
    return () => {
      window.removeEventListener('rpg-sound-event', handleSoundEvent);
    };
  }, [settings]);

  return {
    playClick,
    playXpEarn,
    playQuestComplete,
    playLevelUp,
    playBadgeUnlock
  };
};
