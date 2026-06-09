# 🕹️ Pixel Gym RPG Quest - React TypeScript

Proyek ini adalah aplikasi gamifikasi kebugaran (fitness tracking) bertema RPG konsol retro 32-bit yang dibangun menggunakan **React, TypeScript, dan Vite**. Aplikasi ini mengubah aktivitas fisik/latihan olahraga nyata menjadi petualangan digital, di mana pengguna dapat mengumpulkan poin pengalaman (XP), naik level, menyelesaikan misi (quest), dan membuka lencana pencapaian (badges).

Seluruh sistem dirancang secara modular dan mematuhi spesifikasi desain retro-brutalist NES/GBA yang tercantum dalam [DESIGN.md](DESIGN.md).

---

## 🚀 Fitur Utama

1.  **Modular Game State (`GameStateContext`)**: State manager global terintegrasi yang menyimpan data karakter pahlawan (Warrior, Rogue, Mage), riwayat latihan harian, progres quest harian/mingguan, lencana pencapaian, dan preferensi pengaturan. Semua tersinkronisasi otomatis ke `localStorage`.
2.  **Sintesis Audio 8-Bit (`useSynthAudio`)**: Generator efek suara retro prosedural menggunakan browser **Web Audio API**. Menghasilkan suara bleeps dan arpeggio kemenangan otentik tanpa perlu mengunduh berkas audio MP3/WAV besar.
3.  **Visual CRT & Scanlines**: Filter visual retro tabung kaca dengan garis-garis scanline dinamis, efek getar layar (screen shake) saat latihan dicatat, dan efek kelengkungan layar tabung cembung.
4.  **Komponen UI NES/RPG Retro**: Primitive tombol mekanis interaktif, progress bar berbentuk blok pixel, kotak speech dialog dengan efek mesin tik, serta input berbingkai tebal brutalist.

---

## 🛠️ Instalasi & Cara Menjalankan

Ikuti langkah-langkah berikut untuk memasang dependensi dan menjalankan proyek di mesin lokal Anda:

### 1. Prasyarat
Pastikan Anda sudah menginstal Node.js versi 18 ke atas dan npm di sistem Anda.

### 2. Menginstal Dependensi
Jalankan perintah berikut di direktori root proyek untuk mengunduh semua library yang diperlukan (React, TypeScript, Lucide React, dll):
```bash
npm install
```

### 3. Menjalankan Server Development
Gunakan server lokal Vite untuk melihat aplikasi secara real-time di peramban web:
```bash
npm run dev
```
Buka peramban dan navigasikan ke URL lokal yang muncul (biasanya `http://localhost:5173`).

### 4. Build untuk Produksi
Gunakan perintah ini untuk memvalidasi tipe TypeScript dan memaketkan aplikasi ke dalam berkas siap-produksi (`dist/` folder):
```bash
npm run build
```

---

## 📖 Panduan Penggunaan Modul & Komponen

Semua fungsi dan hook dalam aplikasi dideklarasikan dengan komentar penjelasan di dalam kode sumber. Berikut adalah cara menggunakan modul-modul utama:

### 1. Penggunaan Game State Context (`useGameState`)
Dapatkan statistik pahlawan, riwayat log, metode pencatatan latihan, atau penyelesaian misi melalui hook `useGameState`.

```tsx
import { useGameState } from './context/GameStateContext';

const MyComponent = () => {
  const { hero, logWorkout, quests, completeQuest } = useGameState();

  // Mencatat latihan baru (memicu penambahan XP dan getaran layar)
  const handleLog = () => {
    logWorkout("Push-ups", 30, 10, "MEDIUM"); 
    // Parameter: (tipeLatihan, jumlahRepetisi, durasiMenit, intensitas)
  };

  return (
    <div>
      <h3>Nama Hero: {hero?.name}</h3>
      <button onClick={handleLog}>Selesaikan Latihan</button>
    </div>
  );
};
```

### 2. Efek Suara Prosedural (`useSynthAudio`)
Picu efek suara 8-bit klasik secara manual ketika pengguna berinteraksi dengan elemen UI kustom Anda.

```tsx
import { useSynthAudio } from './hooks/useSynthAudio';

const ClickerButton = () => {
  const { playClick, playLevelUp } = useSynthAudio();

  return (
    <div>
      <button onClick={playClick}>Suara Klik</button>
      <button onClick={playLevelUp}>Suara Fanfare Level Up</button>
    </div>
  );
};
```

### 3. Komponen Tombol Mekanis (`Button`)
Tombol interaktif dengan efek bayangan tebal (hard block shadow) dan suara klik otomatis. Saat ditekan, tombol bergeser `4px` ke arah bayangan untuk efek 3D mekanis.

```tsx
import { Button } from './components/Button/Button';

// Menggunakan tombol primer dengan suara klik otomatis terintegrasi
<Button variant="primary" onClick={() => console.log('Slay!')}>
  Mulai Pertempuran
</Button>
```

### 4. Progress Bar Berbentuk Blok (`ProgressBar`)
Bar pengisi yang terbagi menjadi segmen-segmen persegi pixel. Berguna untuk bar Health Point (HP) atau Poin Pengalaman (XP).

```tsx
import { ProgressBar } from './components/ProgressBar/ProgressBar';

// Progress bar stamina dengan total 10 segmen
<ProgressBar
  value={60}
  max={100}
  variant="hp"
  label="Stamina Karakter"
  segmentsCount={10}
/>
```

### 5. Kotak Dialog Mesin Tik (`DialogBox`)
Kotak pidato RPG bergaya mesin tik dengan opsi bercabang. Teks dirender huruf demi huruf. Mengklik kotak dialog akan mempercepat/men-skip proses penulisan secara langsung.

```tsx
import { DialogBox } from './components/DialogBox/DialogBox';

<DialogBox
  text="Halo Petualang! Sloth Lord telah mengintai gym ini. Apakah kamu siap melatih otot belati rogue-mu?"
  speed={30}
  options={[
    { label: "Ya, saya siap!", value: "yes" },
    { label: "Nanti saja.", value: "no" }
  ]}
  onSelectOption={(val) => console.log('Opsi dipilih:', val)}
/>
```

---

## 📁 Struktur Direktori Proyek

*   `DESIGN.md` — Spesifikasi warna `#bc0100` (Red), `#f88400` (Orange), font Space Mono, layout grid, dan gaya bevel borders.
*   `src/index.css` — Global CSS stylesheet yang menampung token warna utama, reset CSS, efek filter scanline CRT, kedipan (flickers), dan scrollbar konsol.
*   `src/context/` — Tempat penyimpanan global state `GameStateContext.tsx`.
*   `src/hooks/` — Berisi custom hook generator Web Audio `useSynthAudio.ts`.
*   `src/components/` — Folder komponen reusable primitif (tombol, card frame, input, dialog, dll).
*   `src/views/` — File-file view halaman utama (Pendaftaran, Dashboard, Quest, Profil, Hall of Fame, Pengaturan).
*   `src/layouts/` — Scaffolding konsol kerangka utama `GameLayout.tsx` dan `GameLayout.css`.
