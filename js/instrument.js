/*
 * INSTRUMEN PENELITIAN — disetujui peneliti.
 * Kode variabel, makna butir, dan skala TIDAK boleh diubah tanpa persetujuan.
 * Revisi DME1–DME4 (frekuensi) dan terjemahan Inggris sudah disetujui.
 */
window.INSTRUMENT = {
  version: "pilot-v1.0",

  // Urutan kode provinsi = kode 1–38 di database (lihat codebook).
  provinces: [
    "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Jambi", "Sumatera Selatan",
    "Bengkulu", "Lampung", "Kepulauan Bangka Belitung", "Kepulauan Riau", "DKI Jakarta",
    "Jawa Barat", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Banten", "Bali",
    "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah",
    "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara",
    "Sulawesi Tengah", "Sulawesi Selatan", "Sulawesi Tenggara", "Gorontalo", "Sulawesi Barat",
    "Maluku", "Maluku Utara", "Papua Barat", "Papua", "Papua Barat Daya", "Papua Tengah",
    "Papua Pegunungan", "Papua Selatan"
  ],

  sections: [
    {
      key: "X1", scale: "agree",
      title: { id: "Bagian 1. Religious Identity Salience (X1)", en: "Part 1. Religious Identity Salience (X1)" },
      short: { id: "Identitas Agama", en: "Religious Identity" },
      intro: null,
      items: [
        { code: "RS1", id: "Agama merupakan bagian penting dari identitas pribadi saya.", en: "Religion is an important part of my personal identity." },
        { code: "RS2", id: "Saya menganggap identitas agama sebagai salah satu hal yang menggambarkan siapa diri saya.", en: "I consider religious identity to be one of the things that describe who I am." },
        { code: "RS3", id: "Saya merasa memiliki ikatan sosial dengan orang-orang yang memiliki agama yang sama dengan saya.", en: "I feel socially connected to people who share my religion." },
        { code: "RS4", id: "Identitas agama memengaruhi cara saya menilai berbagai persoalan politik di Indonesia.", en: "My religious identity influences how I assess various political issues in Indonesia." }
      ]
    },
    {
      key: "X2", scale: "agree",
      title: { id: "Bagian 2. Ethnic Identity Salience (X2)", en: "Part 2. Ethnic Identity Salience (X2)" },
      short: { id: "Identitas Etnis", en: "Ethnic Identity" },
      intro: null,
      items: [
        { code: "ES1", id: "Identitas etnis merupakan bagian penting dari diri saya.", en: "Ethnic identity is an important part of who I am." },
        { code: "ES2", id: "Saya menganggap asal-usul etnis sebagai salah satu unsur yang menggambarkan identitas saya.", en: "I consider my ethnic origin to be one of the elements that describe my identity." },
        { code: "ES3", id: "Saya merasa memiliki ikatan sosial dengan orang-orang yang berasal dari kelompok etnis yang sama dengan saya.", en: "I feel socially connected to people from the same ethnic group as mine." },
        { code: "ES4", id: "Identitas etnis memengaruhi cara saya menilai berbagai persoalan politik di Indonesia.", en: "My ethnic identity influences how I assess various political issues in Indonesia." }
      ]
    },
    {
      key: "M", scale: "agree",
      title: { id: "Bagian 3. Perceived Threat (M)", en: "Part 3. Perceived Threat (M)" },
      short: { id: "Persepsi Ancaman", en: "Perceived Threat" },
      intro: {
        id: "Pertimbangkan kelompok agama atau etnis yang Anda anggap penting bagi identitas diri Anda.",
        en: "Please consider the religious or ethnic group(s) that you consider important to your own identity."
      },
      items: [
        { code: "PT1", id: "Saya merasa nilai dan budaya kelompok yang saya anggap penting dapat menghadapi ancaman dalam kehidupan sosial Indonesia.", en: "I feel that the values and culture of the group I consider important may face threats in Indonesian social life." },
        { code: "PT2", id: "Saya merasa kepentingan politik kelompok yang saya anggap penting dapat kurang terwakili dalam proses politik.", en: "I feel that the political interests of the group I consider important may be underrepresented in the political process." },
        { code: "PT3", id: "Saya merasa kelompok yang saya anggap penting dapat mengalami perlakuan tidak adil dalam masyarakat.", en: "I feel that the group I consider important may experience unfair treatment in society." },
        { code: "PT4", id: "Saya merasa kepentingan kelompok yang saya anggap penting dapat terancam oleh keputusan atau kebijakan politik tertentu.", en: "I feel that the interests of the group I consider important may be threatened by certain political decisions or policies." }
      ]
    },
    {
      key: "Y", scale: "agree",
      title: { id: "Bagian 4. Political Mobilization (Y)", en: "Part 4. Political Mobilization (Y)" },
      short: { id: "Mobilisasi Politik", en: "Political Mobilization" },
      intro: null,
      items: [
        { code: "PM1", id: "Saya bersedia berpartisipasi dalam kegiatan politik yang berkaitan dengan persoalan yang saya anggap penting.", en: "I am willing to participate in political activities related to issues that I consider important." },
        { code: "PM2", id: "Saya bersedia mengikuti kegiatan kolektif untuk menyuarakan kepentingan kelompok atau masyarakat.", en: "I am willing to join collective activities to voice the interests of a group or of society." },
        { code: "PM3", id: "Saya bersedia menyampaikan pendapat mengenai isu politik melalui kegiatan publik atau media sosial.", en: "I am willing to express my opinions on political issues through public activities or social media." },
        { code: "PM4", id: "Saya bersedia mengajak orang lain untuk berpartisipasi dalam kegiatan politik yang saya dukung.", en: "I am willing to invite others to participate in the political activities that I support." }
      ]
    },
    {
      key: "Z", scale: "freq",
      title: { id: "Bagian 5. Digital Media Exposure (Z)", en: "Part 5. Digital Media Exposure (Z)" },
      short: { id: "Paparan Media Digital", en: "Digital Media Exposure" },
      intro: null,
      items: [
        { code: "DME1", id: "Seberapa sering Anda memperoleh informasi mengenai politik Indonesia melalui media digital?", en: "How often do you obtain information about Indonesian politics through digital media?" },
        { code: "DME2", id: "Seberapa sering Anda melihat konten politik yang membahas identitas agama atau etnis di media digital?", en: "How often do you see political content on digital media that discusses religious or ethnic identity?" },
        { code: "DME3", id: "Seberapa sering Anda melihat perdebatan atau diskusi politik di media sosial?", en: "How often do you see political debates or discussions on social media?" },
        { code: "DME4", id: "Seberapa sering Anda menjumpai pesan atau narasi politik yang sama secara berulang di media digital?", en: "How often do you encounter the same political messages or narratives repeatedly on digital media?" }
      ]
    }
  ],

  // Data demografis (opsional semua). Kode numerik sesuai codebook di Google Sheets.
  demographics: [
    { key: "age", type: "number", label: { id: "Usia", en: "Age" } },
    {
      key: "gender", type: "radio", label: { id: "Jenis kelamin", en: "Gender" },
      options: [
        { code: 1, id: "Laki-laki", en: "Male" },
        { code: 2, id: "Perempuan", en: "Female" },
        { code: 3, id: "Memilih tidak menjawab", en: "Prefer not to answer" }
      ]
    },
    {
      key: "province", type: "select", label: { id: "Provinsi tempat tinggal", en: "Province of residence" },
      options: null // diisi otomatis dari daftar provinsi di atas (lihat app.js)
    },
    {
      key: "education", type: "radio", label: { id: "Pendidikan terakhir", en: "Highest level of education" },
      options: [
        { code: 1, id: "SD", en: "Elementary school (SD)" },
        { code: 2, id: "SMP", en: "Junior high school (SMP)" },
        { code: 3, id: "SMA/SMK", en: "Senior high school (SMA/SMK)" },
        { code: 4, id: "Diploma", en: "Diploma" },
        { code: 5, id: "S1", en: "Bachelor (S1)" },
        { code: 6, id: "S2", en: "Master (S2)" },
        { code: 7, id: "S3", en: "Doctorate (S3)" }
      ]
    },
    {
      key: "occupation", type: "radio", label: { id: "Pekerjaan", en: "Occupation" },
      options: [
        { code: 1, id: "Pelajar/Mahasiswa", en: "Student" },
        { code: 2, id: "ASN", en: "Civil servant (ASN)" },
        { code: 3, id: "Pegawai swasta", en: "Private sector employee" },
        { code: 4, id: "Wiraswasta", en: "Self-employed" },
        { code: 5, id: "Petani/Nelayan", en: "Farmer/Fisher" },
        { code: 6, id: "Lainnya", en: "Other" }
      ]
    },
    {
      key: "social_media_use", type: "radio", label: { id: "Apakah Anda menggunakan media sosial?", en: "Do you use social media?" },
      options: [
        { code: 1, id: "Ya", en: "Yes" },
        { code: 2, id: "Tidak", en: "No" }
      ]
    },
    {
      key: "daily_social_media_hours", type: "radio", label: { id: "Rata-rata penggunaan media sosial setiap hari", en: "Average daily social media use" },
      options: [
        { code: 1, id: "Kurang dari 1 jam", en: "Less than 1 hour" },
        { code: 2, id: "1–2 jam", en: "1–2 hours" },
        { code: 3, id: "3–4 jam", en: "3–4 hours" },
        { code: 4, id: "5–6 jam", en: "5–6 hours" },
        { code: 5, id: "Lebih dari 6 jam", en: "More than 6 hours" }
      ]
    }
  ]
};
