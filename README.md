# 🤖 Multi-Model AI Client (BYOK)

![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-Mobile-61DAFB?style=for-the-badge&logo=react&logoColor=000000)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Vercel AI SDK](https://img.shields.io/badge/SDK-Vercel_AI_SDK-000000?style=for-the-badge&logo=vercel&logoColor=white)

Aplikasi mobile klien AI multi-model berbasis **React Native (Expo SDK 58 + TypeScript)** dengan konsep **BYOK (*Bring Your Own Key*)**, penyimpanan API Key terenkripsi secara lokal menggunakan **SecureStore**, serta riwayat obrolan persisten menggunakan **SQLite**.

Seluruh provider yang dikonfigurasi dapat diuji secara **gratis (*free tier*)** tanpa server perantara—permintaan dikirim langsung dari perangkat pengguna ke endpoint resmi masing-masing penyedia.

Proyek ini dibuat untuk memenuhi tugas/latihan **Praktikum Mobile** di Program Studi Teknik Informatika, Universitas Langlangbuana Bandung.

---

## 🖼️ Tampilan Aplikasi

| Layar Obrolan Awal | Obrolan (Markdown & Kode) | Pengaturan API Keys (BYOK) |
| :---: | :---: | :---: |
| <img src="./assets/screenshots/chat-empty.jpeg" alt="Layar Obrolan Awal" width="240" /> | <img src="./assets/screenshots/chat-markdown.jpeg" alt="Obrolan Markdown dan Blok Kode" width="240" /> | <img src="./assets/screenshots/settings.jpeg" alt="Pengaturan API Keys BYOK" width="240" /> |
| *Tampilan awal dengan pemilih 3 provider AI gratis.* | *Balasan AI format Markdown lengkap dengan tombol Salin.* | *Pengelolaan API Key terenkripsi di `expo-secure-store`.* |

---

## ✨ Fitur Utama

- **Multi-Model Gratis dalam Satu Antarmuka** — Beralih cepat antara **Google Gemini**, **GroqCloud**, dan **OpenRouter** melalui *pill selector* di bagian atas layar chat.
- **Konsep BYOK & Enkripsi OS (`expo-secure-store`)** — API Key pengguna disimpan di Keychain/Keystore perangkat, tidak pernah disimpan di database SQLite biasa, tidak ditampilkan ulang setelah disimpan, dan langsung dikosongkan dari state React sesaat setelah disimpan.
- **Riwayat Percakapan Lokal (`expo-sqlite`)** — Menggunakan `PRAGMA foreign_keys = ON` dan mode `WAL` dengan relasi tabel `threads` & `messages` (`ON DELETE CASCADE`), indeks waktu pesan, serta dukungan membuat sesi obrolan baru (**+ Baru**).
- **Render Markdown & Salin Blok Kode** — Balasan AI ditampilkan dalam format teks kaya (heading, bold, list, inline code, blockquote, tabel) dengan header blok kode dan tombol **Salin** berbasis `expo-clipboard`.
- **Sanitasi Error Otomatis** — Menyensor nilai literal API Key maupun pola autentikasi umum (`sk-`, `gsk_`, `AIza`, `Bearer`, `?key=`, `x-api-key`) sebelum dicatat ke `console.warn` atau ditampilkan di `Alert`.
- **Optimistic UI & Guard Input** — Pesan pengguna langsung disimpan dan muncul di layar saat menunggu respons AI, dengan penanganan keyboard Android/iOS melalui `KeyboardAvoidingView` dan `react-native-safe-area-context`.

---

## 🌐 Provider & Model Aktif

| Provider | Model ID | Prefix Key | Base URL / Endpoint | Portal API Key |
| --- | --- | --- | --- | --- |
| **Google (Gemini)** | `gemini-3.5-flash-lite` | `AIza...` | Native (`@ai-sdk/google`) | [aistudio.google.com](https://aistudio.google.com) |
| **GroqCloud** | `openai/gpt-oss-120b` | `gsk_...` | `https://api.groq.com/openai/v1` | [console.groq.com/keys](https://console.groq.com/keys) |
| **OpenRouter** | `openrouter/free` | `sk-or-...` | `https://openrouter.ai/api/v1` | [openrouter.ai](https://openrouter.ai) |

> **Catatan Kuota & Teknis:**
> - **Groq** dan **OpenRouter** dipanggil melalui `@ai-sdk/openai` menggunakan metode **`.chat(modelId)`** agar selalu mengarah ke endpoint `/chat/completions`.
> - Batas *free tier* tiap provider dapat berubah sewaktu-waktu (mis. Groq 10 RPM / 100 RPD dan 8K TPM / 200K TPD per model; OpenRouter 20 RPM / 50 RPD untuk model gratis tanpa kredit). Jika riwayat chat sudah panjang dan muncul HTTP `413` di Groq, tekan **+ Baru** untuk memulai thread baru.
> - Hindari mengirim data pribadi atau rahasia ke endpoint gratis karena sebagian provider dapat mencatat prompt pada paket gratis.

---

## 🛠️ Teknologi & Dependensi

| Package | Fungsi |
| --- | --- |
| `expo` (SDK 58) & `typescript` | Framework & bahasa utama (`blank-typescript`) |
| `expo-sqlite` | Database lokal sinkron untuk tabel `threads` dan `messages` |
| `expo-secure-store` | Penyimpanan API Key terenkripsi di tingkat OS |
| `expo-clipboard` | Menyalin isi blok kode pada balasan AI |
| `react-native-safe-area-context` | Penanganan area aman layar (*notch/status bar/navigation bar*) |
| `ai` (Vercel AI SDK) | Antarmuka terpadu pemanggilan `generateText` & tipe `ModelMessage` |
| `@ai-sdk/google` & `@ai-sdk/openai` | Adaptor provider Gemini serta endpoint OpenAI-compatible (Groq & OpenRouter) |
| `@ungap/structured-clone` | Polyfill `structuredClone` untuk runtime Hermes / React Native |
| `react-native-markdown-display` + `punycode` | Render balasan Markdown & blok kode (*atau fork `@ronradtke/react-native-markdown-display`*) |

---

## 📁 Struktur Proyek

```text
ai-client-app/
├── assets/
│   └── screenshots/
│       ├── chat-empty.png        # Screenshot layar obrolan awal
│       ├── chat-markdown.png     # Screenshot balasan Markdown & blok kode
│       └── settings.png          # Screenshot layar pengaturan API Keys
├── src/
│   ├── components/
│   │   └── MarkdownMessage.tsx   # Renderer Markdown + blok kode & tombol Salin
│   ├── constants/
│   │   └── models.ts             # Daftar model gratis & metadata provider
│   ├── db/
│   │   └── database.ts           # Skema SQLite, PRAGMA foreign_keys, CRUD threads & messages
│   ├── screens/
│   │   ├── ChatScreen.tsx        # UI obrolan utama, pemilih model, integrasi SQLite
│   │   └── SettingsScreen.tsx    # UI kelola (simpan/hapus) BYOK API Keys
│   ├── services/
│   │   ├── aiClient.ts           # Router multi-provider + sanitasi error API Key
│   │   └── keyStorage.ts         # Wrapper baca/tulis/hapus expo-secure-store
│   └── types/
│       ├── chat.ts               # Tipe AIProvider, Thread, dan Message
│       └── polyfills.d.ts        # Deklarasi tipe untuk @ungap/structured-clone
├── App.tsx                       # Entry point, polyfill, init SQLite, navigasi layar
├── app.json                      # Konfigurasi Expo
├── index.ts                      # Registrasi root component
├── package.json                  # Daftar dependensi & script
├── tsconfig.json                 # Konfigurasi TypeScript
└── README.md                     # Dokumentasi proyek
```

---

## 🚀 Cara Instalasi & Menjalankan

### Prasyarat

- **Node.js** versi LTS
- Aplikasi **Expo Go** versi SDK 58 di perangkat Android/iOS *(memerlukan login akun Expo)*
- Minimal satu API Key gratis dari **Google AI Studio**, **GroqCloud**, atau **OpenRouter**

### Langkah Instalasi

1. **Clone repositori**
   ```bash
   git clone [https://github.com/meyies/ai-client-app.git](https://github.com/meyies/ai-client-app.git)
   cd ai-client-app
   ```

2. **Install dependensi**
   ```bash
   npm install
   ```
   *(Jika muncul peringatan peer dependency dari `react-native-markdown-display` pada React 19, jalankan `npm install --legacy-peer-deps`.)*

3. **Verifikasi TypeScript (opsional)**
   ```bash
   npx tsc --noEmit
   ```

4. **Jalankan server Expo Go**
   ```bash
   npx expo start --go
   ```
   *(Gunakan `npx expo start --go --tunnel` jika laptop dan HP berada di jaringan berbeda atau terblokir firewall.)*

5. **Buka & atur API Key**
   - Pindai QR code dari aplikasi **Expo Go**.
   - Ketuk tombol **API Keys** di pojok kanan atas, masukkan salah satu kunci (disarankan **Google Gemini** untuk mulai cepat), lalu tekan **Simpan Key**.
   - Kembali ke layar chat, pilih model sesuai key yang sudah diatur, lalu mulai percakapan.

---

## 🔒 Praktik Keamanan

- **Jangan pernah melakukan commit API Key** ke dalam file kode, tangkapan layar, maupun repositori GitHub.
- Semua kunci dibaca sesaat sebelum request di `src/services/aiClient.ts` dan disensor otomatis oleh fungsi `sanitizeErrorMessage()` jika terjadi error HTTP/jaringan.
- Untuk pengujian di Expo Go, jangan mengaktifkan opsi `requireAuthentication: true` pada `expo-secure-store` karena memerlukan konfigurasi izin biometrik native.

---

## 👨‍💻 Pengembang

- **Nama:** Naufal Maulana Syahputra
- **NPM:** 41155050240011
- **Program Studi:** Teknik Informatika — Fakultas Teknik, Universitas Langlangbuana Bandung
- **GitHub:** [@meyies](https://github.com/meyies)
