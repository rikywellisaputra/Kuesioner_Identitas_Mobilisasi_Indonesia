/**
 * BACKEND KUESIONER PENELITIAN — Google Apps Script (bound ke Google Sheets)
 * "Identity as an Instrument of Political Mobilization in Indonesia" (pilot)
 *
 * Pemasangan (detail di PANDUAN-PEMASANGAN.md):
 *  1. Di Google Sheets: Ekstensi > Apps Script, tempel seluruh isi file ini.
 *  2. Jalankan setupSheets() SEKALI (beri izin saat diminta).
 *  3. Terapkan > Deployment baru > Jenis: Aplikasi web
 *       - Jalankan sebagai: Saya (akun pemilik Sheet)
 *       - Siapa yang memiliki akses: Siapa saja
 *  4. Salin URL berakhiran /exec ke js/config.js (APPS_SCRIPT_URL).
 *
 * Catatan keamanan: tidak ada kunci rahasia di kode ini maupun di website.
 * Akses Sheet hanya melalui akun pemilik; responden tidak perlu login.
 */

var SHEET_RESPONSES = 'responses';
var SHEET_CODEBOOK = 'codebook';
var INSTRUMENT_VERSION = 'pilot-v1.0';
var MAX_BODY_CHARS = 8000;
var MIN_ELAPSED_MS = 10000;          // di bawah 10 detik dianggap bot
var MAX_ELAPSED_MS = 86400000;       // 24 jam
var PROVINCE_COUNT = 38;

// 20 kode indikator — JANGAN diubah tanpa persetujuan peneliti.
var INDICATORS = [
  'RS1', 'RS2', 'RS3', 'RS4',
  'ES1', 'ES2', 'ES3', 'ES4',
  'PT1', 'PT2', 'PT3', 'PT4',
  'PM1', 'PM2', 'PM3', 'PM4',
  'DME1', 'DME2', 'DME3', 'DME4'
];

// Aturan data demografis (semua opsional). Kode sesuai codebook.
var DEMO_RULES = {
  age:                      { type: 'age' },
  gender:                   { type: 'code', max: 3 },
  province:                 { type: 'code', max: PROVINCE_COUNT },
  education:                { type: 'code', max: 7 },
  occupation:               { type: 'code', max: 6 },
  social_media_use:         { type: 'code', max: 2 },
  daily_social_media_hours: { type: 'code', max: 5 }
};
var DEMO_KEYS = Object.keys(DEMO_RULES);

// Urutan kolom persis seperti spesifikasi SmartPLS, ditambah dua kolom audit di akhir.
var HEADERS = ['response_id', 'timestamp', 'language']
  .concat(DEMO_KEYS)
  .concat(INDICATORS)
  .concat(['consent_agreed', 'instrument_version']);

var INDICATOR_META = [
  ['RS1', 'Religious Identity Salience (X1)', 'Personal importance', 'agree'],
  ['RS2', 'Religious Identity Salience (X1)', 'Self-identification', 'agree'],
  ['RS3', 'Religious Identity Salience (X1)', 'Social belonging', 'agree'],
  ['RS4', 'Religious Identity Salience (X1)', 'Political relevance', 'agree'],
  ['ES1', 'Ethnic Identity Salience (X2)', 'Personal importance', 'agree'],
  ['ES2', 'Ethnic Identity Salience (X2)', 'Self-identification', 'agree'],
  ['ES3', 'Ethnic Identity Salience (X2)', 'Social belonging', 'agree'],
  ['ES4', 'Ethnic Identity Salience (X2)', 'Political relevance', 'agree'],
  ['PT1', 'Perceived Threat (M)', 'Cultural threat', 'agree'],
  ['PT2', 'Perceived Threat (M)', 'Political threat', 'agree'],
  ['PT3', 'Perceived Threat (M)', 'Social threat', 'agree'],
  ['PT4', 'Perceived Threat (M)', 'Collective interest threat', 'agree'],
  ['PM1', 'Political Mobilization (Y)', 'Political participation', 'agree'],
  ['PM2', 'Political Mobilization (Y)', 'Collective action', 'agree'],
  ['PM3', 'Political Mobilization (Y)', 'Political expression', 'agree'],
  ['PM4', 'Political Mobilization (Y)', 'Mobilization support', 'agree'],
  ['DME1', 'Digital Media Exposure (Z)', 'Exposure frequency', 'freq'],
  ['DME2', 'Digital Media Exposure (Z)', 'Identity-related exposure', 'freq'],
  ['DME3', 'Digital Media Exposure (Z)', 'Political discussion exposure', 'freq'],
  ['DME4', 'Digital Media Exposure (Z)', 'Repeated exposure', 'freq']
];

/* ===================== ENDPOINT WEB APP ===================== */

function doGet() {
  return jsonOut_({ ok: true, service: 'kuesioner-penelitian', version: INSTRUMENT_VERSION });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '';
    if (!raw || raw.length > MAX_BODY_CHARS) {
      return jsonOut_({ ok: false, error: 'validation' });
    }

    var body;
    try {
      body = JSON.parse(raw);
    } catch (parseErr) {
      return jsonOut_({ ok: false, error: 'validation' });
    }

    var v = validatePayload_(body);
    if (!v.ok) {
      Logger.log('Validasi gagal: ' + v.message);
      return jsonOut_({ ok: false, error: 'validation' });
    }

    lock.waitLock(20000);
    var sheet = getOrCreateSheet_(SHEET_RESPONSES);
    ensureHeaders_(sheet);

    // Pencegahan pengiriman ganda: response_id yang sudah ada tidak ditulis ulang.
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === body.response_id) {
          return jsonOut_({ ok: true, status: 'duplicate' });
        }
      }
    }

    sheet.appendRow(buildRow_(body.response_id, body.language, v.clean));
    return jsonOut_({ ok: true, status: 'saved' });
  } catch (err) {
    Logger.log('Error doPost: ' + err);
    return jsonOut_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) { /* lock belum diambil */ }
  }
}

/* ===================== VALIDASI ===================== */

function validatePayload_(b) {
  if (!b || typeof b !== 'object') return fail_('Payload bukan objek.');
  if (b.consent_agreed !== true) return fail_('Persetujuan belum diberikan.');
  if (b.screening_18plus !== true) return fail_('Penyaring usia belum terpenuhi.');
  if (typeof b.honeypot === 'string' && b.honeypot.length > 0) return fail_('Honeypot terisi.');

  if (typeof b.response_id !== 'string' ||
      !/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(b.response_id)) {
    return fail_('response_id tidak valid.');
  }
  if (b.language !== 'id' && b.language !== 'en') return fail_('Bahasa tidak valid.');

  var el = Number(b.elapsed_ms);
  if (!isFinite(el) || el < MIN_ELAPSED_MS || el > MAX_ELAPSED_MS) return fail_('Waktu pengisian tidak wajar.');

  var clean = { demo: {}, answers: {} };
  var d = (b.demographics && typeof b.demographics === 'object') ? b.demographics : {};
  for (var k = 0; k < DEMO_KEYS.length; k++) {
    var key = DEMO_KEYS[k];
    var c = cleanDemo_(key, d[key]);
    if (!c.ok) return fail_('Data demografis tidak valid: ' + key);
    clean.demo[key] = c.value;
  }

  var a = (b.answers && typeof b.answers === 'object') ? b.answers : {};
  for (var i = 0; i < INDICATORS.length; i++) {
    var code = INDICATORS[i];
    var n = Number(a[code]);
    if (!isInteger_(n) || n < 1 || n > 5) return fail_('Jawaban ' + code + ' tidak valid.');
    clean.answers[code] = n;
  }

  return { ok: true, clean: clean };
}

function cleanDemo_(key, v) {
  if (v === '' || v === null || v === undefined) return { ok: true, value: '' };
  if (typeof v !== 'number' && typeof v !== 'string') return { ok: false };
  var n = Number(v);
  if (!isInteger_(n)) return { ok: false };
  var rule = DEMO_RULES[key];
  if (rule.type === 'age') {
    return (n >= 18 && n <= 100) ? { ok: true, value: n } : { ok: false };
  }
  return (n >= 1 && n <= rule.max) ? { ok: true, value: n } : { ok: false };
}

function isInteger_(n) {
  return typeof n === 'number' && isFinite(n) && Math.floor(n) === n;
}

function fail_(message) {
  return { ok: false, message: message };
}

/* ===================== SHEET ===================== */

function buildRow_(responseId, language, clean) {
  var row = [responseId, new Date().toISOString(), language];
  DEMO_KEYS.forEach(function (k) { row.push(clean.demo[k]); });
  INDICATORS.forEach(function (k) { row.push(clean.answers[k]); });
  row.push(1, INSTRUMENT_VERSION);
  return row;
}

function getOrCreateSheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

function ensureHeaders_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

// Jalankan SEKALI secara manual dari editor Apps Script.
function setupSheets() {
  var rs = getOrCreateSheet_(SHEET_RESPONSES);
  ensureHeaders_(rs);

  var cb = getOrCreateSheet_(SHEET_CODEBOOK);
  cb.clear();
  var rows = [['variable', 'label_id', 'label_en', 'values', 'note']];
  rows.push(['response_id', 'ID unik sesi (UUID)', 'Unique session ID (UUID)', 'teks', 'kunci audit']);
  rows.push(['timestamp', 'Waktu diterima server', 'Server receipt time', 'ISO 8601 (UTC)', '']);
  rows.push(['language', 'Bahasa yang digunakan', 'Language used', 'id = Indonesia; en = English', '']);
  rows.push(['age', 'Usia', 'Age', 'angka bulat 18–100; kosong jika tidak diisi', 'opsional']);
  rows.push(['gender', 'Jenis kelamin', 'Gender', '1 = Laki-laki; 2 = Perempuan; 3 = Memilih tidak menjawab', 'opsional']);
  rows.push(['province', 'Provinsi tempat tinggal', 'Province of residence', '1–38 sesuai urutan daftar provinsi di instrumen', 'opsional']);
  rows.push(['education', 'Pendidikan terakhir', 'Highest education', '1 = SD; 2 = SMP; 3 = SMA/SMK; 4 = Diploma; 5 = S1; 6 = S2; 7 = S3', 'opsional']);
  rows.push(['occupation', 'Pekerjaan', 'Occupation', '1 = Pelajar/Mahasiswa; 2 = ASN; 3 = Pegawai swasta; 4 = Wiraswasta; 5 = Petani/Nelayan; 6 = Lainnya', 'opsional']);
  rows.push(['social_media_use', 'Menggunakan media sosial', 'Uses social media', '1 = Ya; 2 = Tidak', 'opsional']);
  rows.push(['daily_social_media_hours', 'Rata-rata penggunaan media sosial per hari', 'Average daily social media use', '1 = Kurang dari 1 jam; 2 = 1–2 jam; 3 = 3–4 jam; 4 = 5–6 jam; 5 = Lebih dari 6 jam', 'opsional']);
  INDICATOR_META.forEach(function (m) {
    var scaleText = m[3] === 'freq'
      ? 'skala frekuensi 1–5: 1 = Tidak Pernah; 2 = Jarang; 3 = Kadang-kadang; 4 = Sering; 5 = Sangat Sering'
      : 'skala persetujuan 1–5: 1 = Sangat Tidak Setuju … 5 = Sangat Setuju';
    rows.push([m[0], m[1] + ' — ' + m[2], m[1] + ' — ' + m[2], scaleText, 'wajib']);
  });
  rows.push(['consent_agreed', 'Persetujuan diberikan', 'Consent given', '1 = ya', '']);
  rows.push(['instrument_version', 'Versi instrumen', 'Instrument version', 'teks', '']);

  cb.getRange(1, 1, rows.length, 5).setValues(rows);
  cb.getRange(1, 1, 1, 5).setFontWeight('bold');
  cb.setFrozenRows(1);
  Logger.log('Sheet responses dan codebook siap.');
}

/* ===================== EKSPOR ===================== */

// Membuat berkas CSV (UTF-8, header baris pertama) di Google Drive.
function exportCsvForSmartPLS() {
  var sheet = getOrCreateSheet_(SHEET_RESPONSES);
  ensureHeaders_(sheet);
  var values = sheet.getDataRange().getValues();
  var csv = values.map(function (row) {
    return row.map(csvCell_).join(',');
  }).join('\n');
  var name = 'responses_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmm') + '.csv';
  var file = DriveApp.createFile(name, csv, MimeType.CSV);
  return file.getUrl();
}

function csvCell_(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) v = Utilities.formatDate(v, 'UTC', "yyyy-MM-dd'T'HH:mm:ss'Z'");
  var s = String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/* ===================== MENU DI SHEET ===================== */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Penelitian')
    .addItem('Ekspor CSV untuk SmartPLS', 'menuExport_')
    .addItem('Siapkan sheet (sekali saja)', 'setupSheets')
    .addToUi();
}

function menuExport_() {
  var url = exportCsvForSmartPLS();
  SpreadsheetApp.getUi().alert('File CSV dibuat di Google Drive Anda:\n' + url);
}

/* ===================== UTIL ===================== */

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
