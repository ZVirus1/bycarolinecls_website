/**
 * The two message catalogues.
 *
 * WHAT IS DELIBERATELY NOT HERE:
 *
 * - Package names on the pricelist ("Wedding Day · Full Day"). They are the
 *   trade words Caroline prints on her PDFs, so they stay identical in both
 *   languages (see content/pricelist.js).
 * - "Instagram", "WhatsApp", "TikTok", "@bycarolinecls", "Bycarolinecls".
 *   Brand nouns.
 * - "Medan, North Sumatra, Indonesia". An address line, not a sentence.
 * - `hero.tagline` and `footer.rights` hold the English string in both
 *   catalogues on purpose: "Bridal Makeup Artist" is how Caroline bills
 *   herself, and the copyright line is a legal formula.
 *
 * TONE, INDONESIAN: casual and warm, the way Caroline actually writes to
 * clients. "Kamu", short sentences, and the English trade words everyone in
 * the Medan wedding scene already uses (makeup, hairdo, retouch, booking, DP,
 * H-1, softlens, sangjit, trial). Never "Anda", never textbook Indonesian.
 *
 * Keys are flat and dotted. A missing key falls back to English rather than
 * rendering the key itself.
 */
export const MESSAGES = {
  en: {
    'locale.label': 'EN',
    'locale.switch': 'Baca dalam Bahasa Indonesia',

    'nav.home': 'Home',
    'nav.portfolio': 'Portfolio',
    'nav.pricelist': 'Pricelist',
    'nav.about': 'About',
    'nav.book': 'Book',
    'nav.cta': 'Book now',

    'header.home': 'Bycarolinecls home',
    'header.openMenu': 'Open menu',
    'header.closeMenu': 'Close menu',

    'hero.tagline': 'Bridal Makeup Artist',
    'hero.cta': 'Book now',
    'hero.work': 'View portfolio',

    'soon.body':
      'A new site is on its way. In the meantime, message me directly for bookings and enquiries. I reply within 24 hours.',
    'soon.whatsapp': 'Message on WhatsApp',

    'home.introEyebrow': 'Bridal makeup artist in Medan',
    'home.introHeading': 'Hello, I’m Caroline',
    'home.intro':
      'I offer professional makeup and hairdo for weddings, engagements, sangjit, holy matrimony and other special occasions. Every look is tailored to your features, your dress and the style you have in mind, and made to last from the morning until the end of your event.',
    'home.aboutCta': 'More about me',
    'home.portfolio': 'Portfolio',
    'home.portfolioLoading': 'Loading the latest work…',
    'home.viewAll': 'View full portfolio',
    'home.follow': 'Follow me on Instagram',

    'home.services': 'Services',
    'svc.wedding.title': 'Wedding',
    'svc.wedding.1': 'Wedding day, half day or full day',
    'svc.wedding.2': 'Half day on two different days',
    'svc.wedding.3': 'Engagement, sangjit and holy matrimony',
    'svc.wedding.4': 'Makeup + hairdo, free softlens',
    'svc.general.title': 'Party & family',
    'svc.general.1': 'Party and graduation',
    'svc.general.2': 'Sister and bridesmaid',
    'svc.general.3': 'Mom and mature makeup',
    'svc.general.4': 'Makeup + hairdo, or with retouch',
    'svc.from': 'From',
    'svc.prices': 'See prices',

    'testimonials.title': 'Testimonials',
    'testimonials.sample': 'Sample',

    'steps.title': 'How to book',
    'steps.1.title': 'Choose your package',
    'steps.1.body': 'Have a look at the pricelist and pick what suits your event.',
    'steps.2.title': 'Fill in the booking form',
    'steps.2.body': 'Your name, date, address and ready time. It opens in WhatsApp, ready to send.',
    'steps.3.title': 'Secure your date',
    'steps.3.body': 'Once I confirm the date is free, a 50% deposit locks it in.',
    'steps.4.title': 'On the day',
    'steps.4.body': 'The balance is paid the day before, and I come to you.',

    'faq.title': 'Frequently asked questions',
    'faq.1.q': 'Where are you based? Do you have a studio?',
    'faq.1.a':
      'I’m based in Medan, North Sumatra. My studio is on the way, but for now I come to you: your home, hotel, apartment or venue.',
    'faq.2.q': 'How do I book?',
    'faq.2.a':
      'Fill in the booking form on this site and send it on WhatsApp. I’ll check my schedule, and once the date is confirmed a 50% deposit secures it.',
    'faq.3.q': 'When is the rest paid?',
    'faq.3.a': 'The balance is due the day before your event (H-1).',
    'faq.4.q': 'Can I cancel or change the number of people?',
    'faq.4.a':
      'You can, but a cancellation or a smaller number of people means the deposit is forfeited, so please book for what you need.',
    'faq.5.q': 'Do you travel outside Medan?',
    'faq.5.a':
      'Yes, out of town and abroad too. There’s an extra fee on top of hotel and transport, depending on the location. Within Medan, a transport fee may apply from 10 km.',
    'faq.6.q': 'What’s included in the wedding packages?',
    'faq.6.a':
      'Every package includes makeup + hairdo and free softlens. The Full Day package also includes one retouch and a free trial.',
    'faq.7.q': 'Do you do makeup for family and bridesmaids?',
    'faq.7.a':
      'Of course: party, sister, bridesmaid, graduation and mom or mature makeup are all on the general pricelist.',
    'faq.8.q': 'What time will you start?',
    'faq.8.a':
      'Tell me the time you need to be ready, with your makeup finished, and I’ll plan the start time around it.',

    'cta.title': 'Check my availability',
    'cta.sub':
      'Send me your event details on WhatsApp and I’ll confirm my schedule within 24 hours.',

    'portfolio.title': 'Portfolio',
    'portfolio.lede': 'Recent work from my Instagram. Tap a photo to open the post.',
    'portfolio.ledeFallback': 'A selection of recent work.',
    'portfolio.emptyBefore': 'Nothing to show yet. New work goes up on',
    'portfolio.emptyAfter': ' first.',
    'portfolio.loading': 'Loading more…',
    'portfolio.caughtUp': 'No more posts to load.',

    'pricelist.eyebrow': 'Wedding & party makeup',
    'pricelist.title': 'Pricelist {year}',
    'pricelist.wedding': 'Wedding',
    'pricelist.weddingSub': 'For the wedding day, engagement, sangjit and holy matrimony.',
    'pricelist.general': 'Party & family',
    'pricelist.generalSub': 'For parties, graduations, sisters, bridesmaids and mothers.',
    'pricelist.popular': 'Most booked',
    'pricelist.download': 'Download PDF',
    'pricelist.downloadWedding': 'Wedding pricelist (PDF)',
    'pricelist.downloadGeneral': 'Party & family pricelist (PDF)',
    'pricelist.terms': 'Booking terms',
    'pricelist.terms.1': 'Please book the package that matches your event.',
    'pricelist.terms.2': 'A 50% deposit is needed to secure your booking.',
    'pricelist.terms.3': 'The balance is paid the day before (H-1).',
    'pricelist.terms.4': 'Cancelling, or reducing the number of people, forfeits the deposit.',
    'pricelist.terms.5':
      'Outside Medan there is an extra fee on top of hotel and transport, depending on the location.',
    'pricelist.book': 'Book now',

    'about.eyebrow': 'About',
    'about.title': 'About {artist}',
    // DRAFT: Caroline should rewrite these in her own words. The certifications
    // are hers (owner, 2026-12-05); nothing else here claims years or numbers.
    'about.p1':
      'I’m Caroline, a bridal makeup artist based in Medan, North Sumatra. I trained at makeup schools and courses in Bangkok, Australia and Indonesia.',
    'about.p2':
      'I do makeup and hairdo for weddings, engagements, sangjit, holy matrimony and family celebrations. Each look is planned around your features, your dress and your venue, with a long-lasting finish that photographs well.',
    'about.p3':
      'My studio is in preparation. For now I come to you, anywhere in Medan, and I also travel out of town and abroad.',
    'about.certTitle': 'Trained & certified',
    'about.cert.1': 'Bangkok',
    'about.cert.2': 'Australia',
    'about.cert.3': 'Indonesia',
    'about.certNote': 'Makeup schools and courses',
    'about.portraitSoon': 'Portrait coming soon',
    'about.findMe': 'Contact',
    'about.location': 'Location',
    'about.book': 'Book now',
    'about.portfolioCta': 'View portfolio',

    'book.eyebrow': 'Bookings',
    'book.title': 'Booking form',
    'book.note':
      'Fill in every field and send it on WhatsApp. I’ll check my schedule and get back to you within 24 hours.',
    'book.name': 'Name',
    'book.date': 'Date of the event',
    'book.address': 'Address',
    'book.addressHint': 'Where should I come to? Home, hotel or venue.',
    'book.ready': 'Ready by (makeup finished)',
    'book.event': 'Event',
    'book.eventPlaceholder': 'Choose your event',
    'book.eventOther': 'Something else',
    'book.phone': 'Phone number',
    'book.instagram': 'Instagram',
    'book.optional': 'optional',
    'book.required': 'Please fill this in',
    'book.pastDate': 'Please choose a date that hasn’t passed',
    'book.badPhone': 'Please check this number',
    'book.missing': 'A few details are missing. Please fill in the highlighted fields.',
    'book.submit': 'Send on WhatsApp',
    'book.preview': 'Preview your message',
    'book.pricesLink': 'Not sure which package? See the pricelist',

    'footer.rights': '© {year} {name}. All rights reserved.',

    'notfound.eyebrow': '404',
    'notfound.title': 'This page doesn’t exist',
    'notfound.body': 'The link may be out of date. Try the portfolio or book a date.',
    'notfound.home': 'Back home',

    'wa.hello': 'Hi Caroline!',
    'wa.enquiry': 'I’d like to ask about booking a makeup date.',
    'wa.book': 'I’d like to book. Here are my details:',
  },

  id: {
    'locale.label': 'ID',
    'locale.switch': 'Read in English',

    'nav.home': 'Beranda',
    'nav.portfolio': 'Portofolio',
    'nav.pricelist': 'Pricelist',
    'nav.about': 'Tentang',
    'nav.book': 'Booking',
    'nav.cta': 'Booking',

    'header.home': 'Beranda Bycarolinecls',
    'header.openMenu': 'Buka menu',
    'header.closeMenu': 'Tutup menu',

    // Left in English on purpose - see the note at the top of this file.
    'hero.tagline': 'Bridal Makeup Artist',
    'hero.cta': 'Booking sekarang',
    'hero.work': 'Lihat portofolio',

    'soon.body':
      'Website baru lagi disiapkan. Sementara itu, langsung chat saya untuk booking atau tanya-tanya ya. Saya balas dalam 24 jam.',
    'soon.whatsapp': 'Chat di WhatsApp',

    'home.introEyebrow': 'Bridal makeup artist di Medan',
    'home.introHeading': 'Hai, saya Caroline',
    'home.intro':
      'Saya melayani makeup dan hairdo untuk wedding, engagement, sangjit, holy matrimony, dan acara spesial lainnya. Setiap look saya sesuaikan dengan bentuk wajah, gaun, dan gaya yang kamu mau, dan dibuat awet dari pagi sampai acara selesai.',
    'home.aboutCta': 'Selengkapnya tentang saya',
    'home.portfolio': 'Portofolio',
    'home.portfolioLoading': 'Sebentar ya, lagi loading…',
    'home.viewAll': 'Lihat semua portofolio',
    'home.follow': 'Follow saya di Instagram',

    'home.services': 'Layanan',
    'svc.wedding.title': 'Wedding',
    'svc.wedding.1': 'Hari H, half day atau full day',
    'svc.wedding.2': 'Half day di dua hari berbeda',
    'svc.wedding.3': 'Engagement, sangjit, dan holy matrimony',
    'svc.wedding.4': 'Makeup + hairdo, gratis softlens',
    'svc.general.title': 'Pesta & keluarga',
    'svc.general.1': 'Pesta dan wisuda',
    'svc.general.2': 'Sister dan bridesmaid',
    'svc.general.3': 'Makeup mama dan mature',
    'svc.general.4': 'Makeup + hairdo, atau dengan retouch',
    'svc.from': 'Mulai dari',
    'svc.prices': 'Lihat harga',

    'testimonials.title': 'Testimoni',
    'testimonials.sample': 'Contoh',

    'steps.title': 'Cara booking',
    'steps.1.title': 'Pilih paket',
    'steps.1.body': 'Cek pricelist dulu, terus pilih yang cocok sama acaramu.',
    'steps.2.title': 'Isi form booking',
    'steps.2.body': 'Nama, tanggal, alamat, dan jam ready. Langsung kebuka di WhatsApp, tinggal kirim.',
    'steps.3.title': 'Kunci tanggalnya',
    'steps.3.body': 'Kalau tanggalnya masih kosong, tinggal DP 50% buat kunci jadwalnya.',
    'steps.4.title': 'Hari H',
    'steps.4.body': 'Pelunasan H-1, dan di hari H saya yang datang ke tempatmu.',

    'faq.title': 'Pertanyaan umum',
    'faq.1.q': 'Lokasinya di mana? Ada studio?',
    'faq.1.a':
      'Saya di Medan, Sumatera Utara. Studionya lagi disiapkan, jadi untuk sekarang saya yang datang ke tempatmu: rumah, hotel, apartemen, atau venue.',
    'faq.2.q': 'Gimana cara booking?',
    'faq.2.a':
      'Isi form booking di website ini, terus kirim lewat WhatsApp. Saya cek jadwal dulu, kalau tanggalnya masih kosong, tinggal DP 50% buat keep tanggalnya ya.',
    'faq.3.q': 'Pelunasannya kapan?',
    'faq.3.a': 'Pelunasan paling lambat H-1 ya.',
    'faq.4.q': 'Bisa cancel atau kurangi jumlah orang?',
    'faq.4.a':
      'Bisa, tapi kalau batal atau ada pengurangan orang, DP-nya dianggap hangus. Jadi booking sesuai kebutuhan ya.',
    'faq.5.q': 'Bisa ke luar kota?',
    'faq.5.a':
      'Bisa, ke luar kota sampai luar negeri juga. Ada biaya tambahan di luar hotel dan transport, tergantung lokasinya. Untuk dalam kota Medan, jarak 10 km ke atas ada biaya transport.',
    'faq.6.q': 'Paket wedding dapat apa aja?',
    'faq.6.a':
      'Semua paket sudah termasuk makeup + hairdo dan gratis softlens. Paket Full Day juga dapat 1× retouch dan gratis trial.',
    'faq.7.q': 'Bisa makeup keluarga dan bridesmaid juga?',
    'faq.7.a':
      'Bisa dong: pesta, sister, bridesmaid, wisuda, sampai makeup mama atau mature, semuanya ada di pricelist general.',
    'faq.8.q': 'Mulai makeup jam berapa?',
    'faq.8.a':
      'Kasih tahu aja jam berapa kamu harus sudah ready (selesai makeup), nanti saya atur jam mulainya.',

    'cta.title': 'Cek ketersediaan tanggal',
    'cta.sub': 'Kirim detail acaramu lewat WhatsApp, nanti saya konfirmasi jadwalnya dalam 24 jam.',

    'portfolio.title': 'Portofolio',
    'portfolio.lede': 'Hasil terbaru dari Instagram saya. Klik foto untuk membuka postingannya.',
    'portfolio.ledeFallback': 'Beberapa hasil makeup terbaru.',
    'portfolio.emptyBefore': 'Belum ada yang bisa ditampilkan. Hasil terbaru selalu duluan muncul di',
    'portfolio.emptyAfter': '.',
    'portfolio.loading': 'Lagi memuat…',
    'portfolio.caughtUp': 'Tidak ada postingan lagi.',

    'pricelist.eyebrow': 'Makeup wedding & pesta',
    'pricelist.title': 'Pricelist {year}',
    'pricelist.wedding': 'Wedding',
    'pricelist.weddingSub': 'Untuk hari H, engagement, sangjit, dan holy matrimony.',
    'pricelist.general': 'Pesta & keluarga',
    'pricelist.generalSub': 'Untuk pesta, wisuda, sister, bridesmaid, dan mama.',
    'pricelist.popular': 'Paling favorit',
    'pricelist.download': 'Download PDF',
    'pricelist.downloadWedding': 'Pricelist wedding (PDF)',
    'pricelist.downloadGeneral': 'Pricelist pesta & keluarga (PDF)',
    'pricelist.terms': 'Ketentuan booking',
    'pricelist.terms.1': 'Sesuaikan booking makeup dengan tujuan acara.',
    'pricelist.terms.2': 'Wajib DP 50% untuk melakukan booking.',
    'pricelist.terms.3': 'Pelunasan H-1.',
    'pricelist.terms.4': 'Cancel booking atau pengurangan orang, DP dianggap hangus.',
    'pricelist.terms.5':
      'Untuk luar kota Medan ada biaya tambahan di luar biaya hotel & transport (tergantung lokasi).',
    'pricelist.book': 'Booking sekarang',

    'about.eyebrow': 'Tentang',
    'about.title': 'Tentang {artist}',
    'about.p1':
      'Hai, saya Caroline, bridal makeup artist di Medan, Sumatera Utara. Saya belajar di sekolah dan kursus makeup di Bangkok, Australia, dan Indonesia.',
    'about.p2':
      'Saya melayani makeup dan hairdo untuk wedding, engagement, sangjit, holy matrimony, dan acara keluarga. Setiap look saya rencanakan sesuai bentuk wajah, gaun, dan venue-mu, dengan hasil yang awet dan bagus di foto.',
    'about.p3':
      'Studio saya lagi disiapkan. Untuk sekarang saya yang datang ke tempatmu, di seluruh Medan, dan bisa juga ke luar kota sampai luar negeri.',
    'about.certTitle': 'Sekolah & sertifikat',
    'about.cert.1': 'Bangkok',
    'about.cert.2': 'Australia',
    'about.cert.3': 'Indonesia',
    'about.certNote': 'Sekolah dan kursus makeup',
    'about.portraitSoon': 'Fotonya menyusul ya',
    'about.findMe': 'Kontak',
    'about.location': 'Lokasi',
    'about.book': 'Booking sekarang',
    'about.portfolioCta': 'Lihat portofolio',

    'book.eyebrow': 'Booking',
    'book.title': 'Form booking',
    'book.note':
      'Isi form-nya dengan lengkap ya, terus kirim lewat WhatsApp. Saya cek jadwal dan balas dalam 24 jam.',
    'book.name': 'Nama',
    'book.date': 'Tanggal acara',
    'book.address': 'Alamat',
    'book.addressHint': 'Saya datang ke mana? Rumah, hotel, atau venue.',
    'book.ready': 'Jam harus ready (selesai makeup)',
    'book.event': 'Acara',
    'book.eventPlaceholder': 'Pilih acaramu',
    'book.eventOther': 'Lainnya',
    'book.phone': 'No. telp',
    'book.instagram': 'Instagram',
    'book.optional': 'opsional',
    'book.required': 'Wajib diisi ya',
    'book.pastDate': 'Tanggalnya sudah lewat, pilih tanggal lain ya',
    'book.badPhone': 'Cek lagi nomornya ya',
    'book.missing': 'Masih ada yang kosong. Lengkapi kolom yang ditandai ya.',
    'book.submit': 'Kirim lewat WhatsApp',
    'book.preview': 'Lihat isi pesannya',
    'book.pricesLink': 'Masih bingung pilih paket? Cek pricelist',

    // Left in English on purpose - see the note at the top of this file.
    'footer.rights': '© {year} {name}. All rights reserved.',

    'notfound.eyebrow': '404',
    'notfound.title': 'Halamannya nggak ketemu',
    'notfound.body': 'Link-nya mungkin sudah nggak berlaku. Coba lihat portofolio atau langsung booking.',
    'notfound.home': 'Balik ke beranda',

    'wa.hello': 'Halo Kak Caroline!',
    'wa.enquiry': 'Saya mau tanya-tanya soal booking makeup.',
    'wa.book': 'Saya mau booking makeup, ini datanya ya:',
  },
}

export const LOCALES = ['en', 'id']
export const DEFAULT_LOCALE = 'en'
