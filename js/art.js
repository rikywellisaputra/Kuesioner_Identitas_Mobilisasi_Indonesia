/*
 * Ilustrasi pendukung (SVG buatan sendiri, bebas hak cipta, tanpa gambar orang atau simbol keagamaan/etnis).
 * Semua ilustrasi bersifat dekoratif; tidak mengubah makna butir instrumen.
 */
window.ART = {
  hero:
    '<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' +
      '<defs><linearGradient id="hgold" x1="0" x2="1" y1="0" y2="1">' +
        '<stop offset="0" stop-color="#e7d3a4"/><stop offset="1" stop-color="#b08a3e"/></linearGradient></defs>' +
      '<g fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1">' +
        '<circle cx="160" cy="90" r="40"/><circle cx="160" cy="90" r="70"/><circle cx="160" cy="90" r="100"/></g>' +
      '<g class="art-flow" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6" stroke-linecap="round">' +
        '<line x1="160" y1="90" x2="60" y2="50"/><line x1="160" y1="90" x2="258" y2="48"/>' +
        '<line x1="160" y1="90" x2="92" y2="142"/><line x1="160" y1="90" x2="232" y2="140"/>' +
        '<line x1="60" y1="50" x2="92" y2="142"/><line x1="258" y1="48" x2="232" y2="140"/></g>' +
      '<g fill="#ffffff">' +
        '<circle cx="60" cy="50" r="9"/><circle cx="258" cy="48" r="9"/>' +
        '<circle cx="92" cy="142" r="9"/><circle cx="232" cy="140" r="9"/></g>' +
      '<circle cx="160" cy="90" r="20" fill="url(#hgold)"/>' +
      '<g fill="none" stroke="#1c3556" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M152 90 L158 96 L170 83"/></g>' +
    '</svg>',

  consent:
    '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" class="art-consent">' +
      '<path class="draw-soft" d="M48 8 L82 20 V44 C82 66 67 80 48 88 C29 80 14 66 14 44 V20 Z" fill="#eef3fa" stroke="#1c3556" stroke-width="3" stroke-linejoin="round"/>' +
      '<path class="draw" d="M32 47 L43 58 L64 36" fill="none" stroke="#b08a3e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  done:
    '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" class="art-done">' +
      '<circle class="draw" cx="48" cy="48" r="40" fill="none" stroke="#1f7a4d" stroke-width="4"/>' +
      '<path class="draw delay" d="M30 50 L42 62 L66 36" fill="none" stroke="#1f7a4d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>',

  // Ikon kecil untuk kartu manfaat (24px, garis)
  icons: {
    heart:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 54 L12 34 C6 28 10 16 20 16 C26 16 30 20 32 24 C34 20 38 16 44 16 C54 16 58 28 52 34 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>',
    eye:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 32 C14 20 50 20 58 32 C50 44 14 44 6 32 Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 54 L52 10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
    lock:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="28" width="36" height="26" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 28 V20 A10 10 0 0 1 42 20 V28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
    exit:
      '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M28 12 H14 V52 H28" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M36 22 L48 32 L36 42 M48 32 H26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },

  // Ilustrasi per konstruk (64px, garis)
  sections: {
    X1: // kelompok yang saling terhubung (ikatan sosial)
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><circle cx="32" cy="20" r="8"/><circle cx="18" cy="44" r="8"/><circle cx="46" cy="44" r="8"/><path d="M27 26 L22 37 M37 26 L42 37 M26 44 H38"/></g></svg>',
    X2: // dua lingkaran yang saling menyambung (identitas kelompok)
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.5"><circle cx="24" cy="32" r="16"/><circle cx="40" cy="32" r="16"/></g></svg>',
    M: // perisai dengan tanda seru (persepsi ancaman)
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M32 6 L54 14 V30 C54 44 44 54 32 58 C20 54 10 44 10 30 V14 Z"/><path d="M32 22 V36"/><path d="M32 44 V45"/></g></svg>',
    Y: // pengeras suara (keterlibatan politik)
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M10 26 H20 L44 14 V50 L20 38 H10 Z"/><path d="M52 24 Q57 32 52 40"/></g></svg>',
    Z: // ponsel dengan sinyal (paparan media digital)
      '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><rect x="20" y="8" width="24" height="48" rx="4"/><path d="M28 48 H36"/><path d="M50 22 Q55 32 50 42"/></g></svg>'
  }
};
