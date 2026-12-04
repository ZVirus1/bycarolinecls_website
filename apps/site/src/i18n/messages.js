/**
 * The two message catalogues.
 *
 * WHAT IS DELIBERATELY NOT HERE:
 *
 * - Service names ("Makeup Wedding Full Day"). They are the trade vocabulary
 *   Indonesian makeup artists already use in English, they are what Caroline
 *   writes on a pricelist, and they are shared with the admin, where the same
 *   strings become invoice line items. Translating them here would make an
 *   Indonesian invoice disagree with an English one for the same booking.
 * - "Instagram", "WhatsApp", "@bycarolinecls", "Bycarolinecls". Brand nouns.
 * - "Medan, Indonesia". Identical in both languages.
 * - `hero.tagline` and `footer.rights`. Both keys still exist in the Indonesian
 *   catalogue, but both hold the English string. "Bridal Makeup Artist" is how
 *   Caroline bills herself and sits under her name as a title rather than as a
 *   sentence, and the copyright line is a legal formula that reads as boilerplate
 *   in either language. Keeping the keys (rather than deleting them and letting
 *   the fallback handle it) makes the choice visible here instead of looking
 *   like a missing translation.
 *
 * Keys are flat and dotted. A missing key falls back to English rather than
 * rendering the key itself - a visitor should never see `nav.about` on a page.
 */
export const MESSAGES = {
  en: {
    'locale.label': 'EN',
    'locale.switch': 'Baca dalam Bahasa Indonesia',

    'nav.home': 'Home',
    'nav.portfolio': 'Portfolio',
    'nav.about': 'About',
    'nav.contact': 'Contact me',

    'header.home': 'Bycarolinecls home',
    'header.openMenu': 'Open menu',
    'header.closeMenu': 'Close menu',

    'hero.tagline': 'Bridal Makeup Artist',
    'hero.cta': 'Check your date',
    'hero.work': 'See the work',

    'soon.body':
      'A new site is on its way. In the meantime, message me directly for bookings and enquiries. I reply within 24 hours.',
    'soon.whatsapp': 'Message on WhatsApp',

    'home.introHeading': 'Every bride, completely herself.',
    'home.intro':
      'I\'m {artist}, a bridal makeup artist in Medan. Makeup is my craft, but the real work is helping every bride feel completely herself on the day that matters most.',
    'home.aboutCta': 'More about me',
    'home.portfolio': 'Recent work',
    'home.portfolioSub': 'Weddings, ceremonies and the evenings around them.',
    'home.portfolioLoading': 'Loading the latest work…',
    'home.viewAll': 'View full portfolio',
    'home.follow': 'Follow me on Instagram',
    'home.services': 'Services',
    'home.servicesSub': 'For the bride, and the people beside her.',
    'home.servicesNote':
      'Every quote depends on your date, location and party size, so I send the pricelist on WhatsApp.',
    'services.group.Wedding': 'For the wedding',
    'services.group.Makeup': 'Family, guests and occasions',
    'home.pricelist': 'Ask for the pricelist',
    'home.ctaTitle': 'Have a date in mind?',
    'home.ctaSub': 'Tell me about it. I reply within 24 hours.',
    'steps.title': 'How booking works',
    'steps.1.title': 'Send your details',
    'steps.1.body':
      'Pick a service, and a date if you have one. WhatsApp opens with your message ready.',
    'steps.2.title': 'We talk it through',
    'steps.2.body': 'Your dress, your venue, your light. I reply within 24 hours.',
    'steps.3.title': 'Your day',
    'steps.3.body':
      'Nothing is booked until we\'ve agreed, so nothing on the day is a surprise.',

    'portfolio.title': 'Portfolio',
    'portfolio.lede': 'Recent work, straight from Instagram.',
    'portfolio.ledeFallback': 'A selection of recent work.',
    'portfolio.emptyBefore': 'Nothing to show yet. New work goes up on',
    'portfolio.emptyAfter': ' first.',
    'portfolio.loading': 'Loading more…',
    'portfolio.caughtUp': 'You\'re all caught up.',

    'about.eyebrow': 'About',
    'about.title': 'Hello, I\'m {artist}.',
    'about.lead':
      'Bridal makeup, to me, is less about a particular look than about a feeling.',
    // DRAFT (about.lead, about.p1 and about.p2) - written to replace the "Replace this with your story" placeholder
    // that was about to go live. Deliberately claims no years of experience, no
    // certifications and no client numbers, because none of that is verified.
    // Caroline should rewrite these in her own words.
    'about.p1':
      'The brief is never really "natural" or "bold". It\'s how you want to feel when you turn around and the people who love you see you for the first time.',
    'about.p2':
      'I work with brides in Medan and the surrounding region: the wedding day itself, and the engagement, prewedding and family portraits around it. Every booking starts with a conversation about your dress, your venue and your light, so that nothing on the day is a surprise.',
    'about.basedIn': 'Based in',
    'about.enquiries': 'Enquiries',
    'about.book': 'Check your date',
    'about.portfolioCta': 'See the portfolio',

    'book.title': 'Let\'s talk about your day',
    'book.note':
      'Ask about prices, availability or a date you have in mind. I reply on WhatsApp within 24 hours.',
    'book.service': 'Service',
    'book.servicePlaceholder': 'Not sure yet',
    'book.date': 'Preferred date',
    'book.time': 'Preferred time',
    'book.submit': 'Continue on WhatsApp',
    'book.preview': 'Preview your message',
    'book.footnote':
      'Fill in what you know and leave the rest. WhatsApp opens with your message ready to send, and nothing is booked until we\'ve talked it through.',

    'footer.rights': '© {year} {name}. All rights reserved.',

    'notfound.eyebrow': '404',
    'notfound.title': "This page doesn't exist",
    'notfound.body': 'The link may be out of date. Try the portfolio or get in touch.',
    'notfound.home': 'Back home',

    'wa.enquiry': 'I would like to enquire about a booking.',
    'wa.prices': 'I would like to ask about your services and prices.',
    'wa.service': 'Service',
    'wa.date': 'Date',
    'wa.time': 'Time',
    'wa.closeDate': 'Could you let me know if you are free? Thank you!',
    'wa.closePrices': 'Could you send me your latest pricelist? Thank you!',
  },

  id: {
    'locale.label': 'ID',
    'locale.switch': 'Read in English',

    'nav.home': 'Beranda',
    'nav.portfolio': 'Portofolio',
    'nav.about': 'Tentang',
    'nav.contact': 'Hubungi Saya',

    'header.home': 'Beranda Bycarolinecls',
    'header.openMenu': 'Buka menu',
    'header.closeMenu': 'Tutup menu',

    // Left in English on purpose - see the note at the top of this file.
    'hero.tagline': 'Bridal Makeup Artist',
    'hero.cta': 'Cek tanggal Anda',
    'hero.work': 'Lihat karya',

    'soon.body':
      'Situs baru sedang dalam perjalanan. Sementara itu, hubungi saya langsung untuk pemesanan dan pertanyaan. Saya membalas dalam 24 jam.',
    'soon.whatsapp': 'Kirim pesan di WhatsApp',

    'home.introHeading': 'Setiap pengantin, seutuhnya dirinya.',
    'home.intro':
      'Saya {artist}, makeup artist pengantin di Medan. Makeup adalah keahlian saya, tetapi tujuan sebenarnya adalah membuat setiap pengantin merasa menjadi dirinya sendiri seutuhnya di hari yang paling berarti.',
    'home.aboutCta': 'Kenali saya lebih dekat',
    'home.portfolio': 'Karya terbaru',
    'home.portfolioSub': 'Pernikahan, upacara adat, dan acara di sekitarnya.',
    'home.portfolioLoading': 'Memuat karya terbaru…',
    'home.viewAll': 'Lihat portofolio lengkap',
    'home.follow': 'Ikuti saya di Instagram',
    'home.services': 'Layanan',
    'home.servicesSub': 'Untuk pengantin, dan orang-orang di sampingnya.',
    'home.servicesNote':
      'Harga menyesuaikan tanggal, lokasi, dan jumlah orang, jadi daftar harga saya kirim lewat WhatsApp.',
    'services.group.Wedding': 'Untuk pernikahan',
    'services.group.Makeup': 'Keluarga, tamu, dan acara lainnya',
    'home.pricelist': 'Minta daftar harga',
    'home.ctaTitle': 'Sudah punya tanggal?',
    'home.ctaSub': 'Ceritakan pada saya. Saya membalas dalam 24 jam.',
    'steps.title': 'Cara memesan',
    'steps.1.title': 'Kirim detail Anda',
    'steps.1.body':
      'Pilih layanan, dan tanggal jika sudah ada. WhatsApp terbuka dengan pesan yang siap dikirim.',
    'steps.2.title': 'Kita bicarakan bersama',
    'steps.2.body': 'Gaun, lokasi, dan pencahayaan Anda. Saya membalas dalam 24 jam.',
    'steps.3.title': 'Hari Anda',
    'steps.3.body':
      'Tidak ada yang dipesan sebelum kita sepakat, agar tidak ada kejutan di hari H.',

    'portfolio.title': 'Portofolio',
    'portfolio.lede': 'Karya terbaru, langsung dari Instagram.',
    'portfolio.ledeFallback': 'Pilihan karya terbaru.',
    'portfolio.emptyBefore':
      'Belum ada yang ditampilkan. Karya terbaru selalu tayang lebih dulu di',
    'portfolio.emptyAfter': '.',
    'portfolio.loading': 'Memuat lagi…',
    'portfolio.caughtUp': 'Semua karya sudah ditampilkan.',

    'about.eyebrow': 'Tentang',
    'about.title': 'Halo, saya {artist}.',
    'about.lead':
      'Bagi saya, makeup pengantin bukan soal satu tampilan tertentu, melainkan soal perasaan.',
    'about.p1':
      'Permintaannya tidak pernah benar-benar "natural" atau "bold", melainkan bagaimana Anda ingin merasa saat berbalik dan orang-orang terdekat melihat Anda untuk pertama kalinya.',
    'about.p2':
      'Saya melayani pengantin di Medan dan sekitarnya: untuk hari pernikahan itu sendiri, juga untuk engagement, prewedding, dan foto keluarga di sekitarnya. Setiap pemesanan dimulai dengan obrolan tentang gaun, lokasi, dan pencahayaan Anda, agar tidak ada kejutan di hari H.',
    'about.basedIn': 'Berlokasi di',
    'about.enquiries': 'Pertanyaan',
    'about.book': 'Cek tanggal Anda',
    'about.portfolioCta': 'Lihat portofolio',

    'book.title': 'Mari bicarakan hari Anda',
    'book.note':
      'Tanyakan harga, ketersediaan, atau tanggal yang Anda rencanakan. Saya membalas lewat WhatsApp dalam 24 jam.',
    'book.service': 'Layanan',
    'book.servicePlaceholder': 'Belum yakin',
    'book.date': 'Tanggal yang diinginkan',
    'book.time': 'Jam yang diinginkan',
    'book.submit': 'Lanjutkan di WhatsApp',
    'book.preview': 'Lihat pesan Anda',
    'book.footnote':
      'Isi yang Anda ketahui, sisanya boleh dikosongkan. WhatsApp akan terbuka dengan pesan siap dikirim, dan belum ada yang dipesan sebelum kita membicarakannya.',

    // Left in English on purpose - see the note at the top of this file.
    'footer.rights': '© {year} {name}. All rights reserved.',

    'notfound.eyebrow': '404',
    'notfound.title': 'Halaman ini tidak ditemukan',
    'notfound.body':
      'Tautannya mungkin sudah tidak berlaku. Coba lihat portofolio atau hubungi saya.',
    'notfound.home': 'Kembali ke beranda',

    'wa.enquiry': 'Saya ingin menanyakan tentang pemesanan.',
    'wa.prices': 'Saya ingin menanyakan layanan dan harganya.',
    'wa.service': 'Layanan',
    'wa.date': 'Tanggal',
    'wa.time': 'Jam',
    'wa.closeDate': 'Boleh saya tahu apakah tanggal ini tersedia? Terima kasih!',
    'wa.closePrices': 'Boleh dikirimkan daftar harga terbarunya? Terima kasih!',
  },
}

export const LOCALES = ['en', 'id']
export const DEFAULT_LOCALE = 'en'
