/*
 * KONFIGURASI WEBSITE — hanya isi di file ini.
 * Jangan memasukkan kunci API, kata sandi, atau kredensial rahasia di sini.
 * URL Apps Script bersifat publik, tetapi perlindungan data dilakukan di sisi server.
 */
window.APP_CONFIG = {
  // Ganti dengan URL Web App Google Apps Script Anda (berakhiran /exec).
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbz6qe3n1tvZCnZn5sjE5-OcNvMdcEyvw2nKhMA3GxKYxb9iLidLe8IsbFftVnz1Z2Fq/exec",

  INSTRUMENT_VERSION: "pilot-v1.0",

  RESEARCHER_NAME: "Dr. Riky Welli Saputra",
  UNIVERSITY_ID: "Kazan (Volga Region) Federal University — Department of Social and Political Sciences",

  // Isi dengan email peneliti. Kosongkan ("") jika tidak ingin ditampilkan.
  CONTACT_EMAIL: "",

  // Isi HANYA setelah nomor persetujuan etik resmi tersedia. Kosongkan jika belum ada.
  ETHICS_APPROVAL: "",

  // Waktu minimum (detik) sebelum pengiriman diterima; membantu menahan bot.
  MIN_SECONDS: 10,

  // Versi Inggris aktif setelah disetujui peneliti.
  ENGLISH_ENABLED: true
};
