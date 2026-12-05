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
    'hero.work': 'See the work',

    'soon.body':
      'A new site is on its way. In the meantime, message me directly for bookings and enquiries. I reply within 24 hours.',
    'soon.whatsapp': 'Message on WhatsApp',

    'home.introEyebrow': 'Hi, I’m Caroline',
    'home.introHeading': 'Beautiful, and still you.',
    'home.intro':
      'I’m a bridal and event makeup artist in Medan. Before I pick up a brush, I get to know you: your features, your dress and how you want to feel. Then I create a look that lasts until the very last photo, and still looks like you.',
    'home.certified': 'Certified in Bangkok, Australia and Indonesia',
    'home.aboutCta': 'More about me',
    'home.portfolio': 'Recent work',
    'home.portfolioSub': 'Weddings, sangjit, holy matrimony and the parties around them.',
    'home.portfolioLoading': 'Loading the latest work…',
    'home.viewAll': 'View full portfolio',
    'home.follow': 'Follow on Instagram',

    'home.services': 'Services',
    'home.servicesSub': 'For the bride, and everyone beside her.',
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

    'testimonials.title': 'Kind <em>words</em>',
    'testimonials.sub': 'From brides and their families.',
    'testimonials.sample': 'Sample',

    'steps.title': 'How to book',
    'steps.1.title': 'Choose your package',
    'steps.1.body': 'Have a look at the pricelist and pick what suits your event.',
    'steps.2.title': 'Fill in the booking form',
    'steps.2.body': 'Your name, date, address and ready time. It opens in WhatsApp, ready to send.',
    'steps.3.title': 'Secure your date',
    'steps.3.body': 'Once I confirm the date is free, a 50% deposit locks it in.',
    'steps.4.title': 'Your day',
    'steps.4.body': 'The balance is paid the day before, and I come to you.',

    'faq.title': 'Questions, <em>answered</em>',
    'faq.sub': 'Anything else? Just ask me on WhatsApp.',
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

    'cta.title': 'Have a date in mind?',
    'cta.sub': 'Let’s make it beautiful. Send me your details on WhatsApp.',

    'portfolio.title': 'Portfolio',
    'portfolio.lede': 'Recent work, straight from Instagram.',
    'portfolio.ledeFallback': 'A selection of recent work.',
    'portfolio.emptyBefore': 'Nothing to show yet. New work goes up on',
    'portfolio.emptyAfter': ' first.',
    'portfolio.loading': 'Loading more…',
    'portfolio.caughtUp': 'You’re all caught up.',

    'pricelist.eyebrow': 'Pricelist {year}',
    'pricelist.title': 'Packages & <em>prices</em>',
    'pricelist.lede': 'Straight from my 2026 pricelist, in rupiah.',
    'pricelist.wedding': 'Wedding',
    'pricelist.weddingSub': 'For the wedding day, engagement, sangjit and holy matrimony.',
    'pricelist.general': 'Party & family',
    'pricelist.generalSub': 'For guests, family, bridesmaids and every other celebration.',
    'pricelist.popular': 'Most booked',
    'pricelist.download': 'Download PDF',
    'pricelist.downloadWedding': 'Wedding pricelist (PDF)',
    'pricelist.downloadGeneral': 'Party & family pricelist (PDF)',
    'pricelist.terms': 'Good to know',
    'pricelist.terms.1': 'Please book the package that matches your event.',
    'pricelist.terms.2': 'A 50% deposit is needed to secure your booking.',
    'pricelist.terms.3': 'The balance is paid the day before (H-1).',
    'pricelist.terms.4': 'Cancelling, or reducing the number of people, forfeits the deposit.',
    'pricelist.terms.5':
      'Outside Medan there is an extra fee on top of hotel and transport, depending on the location.',
    'pricelist.book': 'Book now',

    'about.eyebrow': 'About',
    'about.title': 'About {artist}',
    'about.lead': 'Makeup that looks like you, on the day you’ll remember forever.',
    // DRAFT: Caroline should rewrite these in her own words. The certifications
    // are hers (owner, 2026-12-05); nothing else here claims years or numbers.
    'about.p1':
      'I’m Caroline, a makeup artist based in Medan. I trained at makeup schools in Bangkok, Australia and Indonesia, and I bring a little of each into every face I work on.',
    'about.p2':
      'Whether it’s your wedding, a sangjit, a holy matrimony or a family celebration, I start from you: your features, your dress, your venue and how you want to feel. Then I make sure it lasts from the first photo to the last dance.',
    'about.p3':
      'My studio is on the way. For now I come to you, anywhere in Medan, and out of town or abroad too.',
    'about.certTitle': 'Trained & certified',
    'about.cert.1': 'Bangkok',
    'about.cert.2': 'Australia',
    'about.cert.3': 'Indonesia',
    'about.certNote': 'Makeup schools and courses',
    'about.portraitSoon': 'Portrait coming soon',
    'about.findMe': 'Find me',
    'about.location': 'Location',
    'about.book': 'Book now',
    'about.portfolioCta': 'See the portfolio',

    'book.eyebrow': 'Booking form',
    'book.title': 'Let’s book <em>your day</em>',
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
    'nav.cta': 'Booking sekarang',

    'header.home': 'Beranda Bycarolinecls',
    'header.openMenu': 'Buka menu',
    'header.closeMenu': 'Tutup menu',

    // Left in English on purpose - see the note at the top of this file.
    'hero.tagline': 'Bridal Makeup Artist',
    'hero.cta': 'Booking sekarang',
    'hero.work': 'Lihat hasil makeup',

    'soon.body':
      'Website baru lagi disiapkan. Sementara itu, langsung chat aku aja untuk booking atau tanya-tanya ya. Aku balas dalam 24 jam.',
    'soon.whatsapp': 'Chat di WhatsApp',

    'home.introEyebrow': 'Hai, aku Caroline',
    'home.introHeading': 'Tetap cantik, tetap kamu.',
    'home.intro':
      'Aku makeup artist untuk wedding dan acara spesial di Medan. Sebelum mulai, aku kenalan dulu sama kamu: bentuk wajah, gaun, dan look yang kamu mau. Hasilnya makeup yang awet sampai foto terakhir, dan tetap kamu banget.',
    'home.certified': 'Bersertifikat dari Bangkok, Australia, dan Indonesia',
    'home.aboutCta': 'Kenalan lebih dekat',
    'home.portfolio': 'Hasil terbaru',
    'home.portfolioSub': 'Wedding, sangjit, holy matrimony, sampai party.',
    'home.portfolioLoading': 'Sebentar ya, lagi loading…',
    'home.viewAll': 'Lihat semua portofolio',
    'home.follow': 'Follow di Instagram',

    'home.services': 'Layanan',
    'home.servicesSub': 'Buat pengantin, keluarga, dan bridesmaid-nya.',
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

    'testimonials.title': 'Kata <em>mereka</em>',
    'testimonials.sub': 'Dari para pengantin dan keluarganya.',
    'testimonials.sample': 'Contoh',

    'steps.title': 'Cara booking',
    'steps.1.title': 'Pilih paket',
    'steps.1.body': 'Cek pricelist dulu, terus pilih yang cocok sama acaramu.',
    'steps.2.title': 'Isi form booking',
    'steps.2.body': 'Nama, tanggal, alamat, dan jam ready. Langsung kebuka di WhatsApp, tinggal kirim.',
    'steps.3.title': 'Kunci tanggalnya',
    'steps.3.body': 'Kalau tanggalnya masih kosong, tinggal DP 50% buat kunci jadwalnya.',
    'steps.4.title': 'Hari H',
    'steps.4.body': 'Pelunasan H-1, dan di hari H aku yang datang ke tempatmu.',

    'faq.title': 'Yang sering <em>ditanya</em>',
    'faq.sub': 'Masih ada pertanyaan? Langsung chat aku di WhatsApp aja.',
    'faq.1.q': 'Lokasinya di mana? Ada studio?',
    'faq.1.a':
      'Aku di Medan, Sumatera Utara. Studionya lagi disiapkan, jadi untuk sekarang aku yang datang ke tempatmu: rumah, hotel, apartemen, atau venue.',
    'faq.2.q': 'Gimana cara booking?',
    'faq.2.a':
      'Isi form booking di website ini, terus kirim lewat WhatsApp. Aku cek jadwal dulu, kalau tanggalnya masih kosong, tinggal DP 50% buat keep tanggalnya ya.',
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
      'Kasih tahu aja jam berapa kamu harus sudah ready (selesai makeup), nanti aku atur jam mulainya.',

    'cta.title': 'Sudah ada tanggalnya?',
    'cta.sub': 'Yuk, amankan tanggalmu. Kirim detailnya lewat WhatsApp ya.',

    'portfolio.title': 'Portofolio',
    'portfolio.lede': 'Hasil terbaru, langsung dari Instagram.',
    'portfolio.ledeFallback': 'Beberapa hasil makeup terbaru.',
    'portfolio.emptyBefore': 'Belum ada yang bisa ditampilkan. Hasil terbaru selalu duluan muncul di',
    'portfolio.emptyAfter': '.',
    'portfolio.loading': 'Lagi memuat…',
    'portfolio.caughtUp': 'Sudah semua, nih.',

    'pricelist.eyebrow': 'Pricelist {year}',
    'pricelist.title': 'Paket & <em>harga</em>',
    'pricelist.lede': 'Langsung dari pricelist 2026, dalam rupiah.',
    'pricelist.wedding': 'Wedding',
    'pricelist.weddingSub': 'Untuk hari H, engagement, sangjit, dan holy matrimony.',
    'pricelist.general': 'Pesta & keluarga',
    'pricelist.generalSub': 'Untuk tamu, keluarga, bridesmaid, dan acara spesial lainnya.',
    'pricelist.popular': 'Paling favorit',
    'pricelist.download': 'Download PDF',
    'pricelist.downloadWedding': 'Pricelist wedding (PDF)',
    'pricelist.downloadGeneral': 'Pricelist pesta & keluarga (PDF)',
    'pricelist.terms': 'Catatan booking',
    'pricelist.terms.1': 'Sesuaikan booking makeup dengan tujuan acara.',
    'pricelist.terms.2': 'Wajib DP 50% untuk melakukan booking.',
    'pricelist.terms.3': 'Pelunasan H-1.',
    'pricelist.terms.4': 'Cancel booking atau pengurangan orang, DP dianggap hangus.',
    'pricelist.terms.5':
      'Untuk luar kota Medan ada biaya tambahan di luar biaya hotel & transport (tergantung lokasi).',
    'pricelist.book': 'Booking sekarang',

    'about.eyebrow': 'Tentang',
    'about.title': 'Tentang {artist}',
    'about.lead': 'Makeup yang tetap kamu banget, di hari yang bakal kamu ingat selamanya.',
    'about.p1':
      'Hai, aku Caroline, makeup artist di Medan. Aku belajar makeup di Bangkok, Australia, dan Indonesia, dan semua ilmunya aku pakai tiap kali makeup-in klien.',
    'about.p2':
      'Mau wedding, sangjit, holy matrimony, atau acara keluarga, aku selalu mulai dari kamu: bentuk wajah, gaun, venue, dan kamu maunya look yang kayak gimana. Terus aku pastiin makeup-nya awet dari foto pertama sampai acara selesai.',
    'about.p3':
      'Studioku lagi disiapkan. Untuk sekarang aku yang datang ke tempatmu, di seluruh Medan, juga ke luar kota sampai luar negeri.',
    'about.certTitle': 'Sekolah & sertifikat',
    'about.cert.1': 'Bangkok',
    'about.cert.2': 'Australia',
    'about.cert.3': 'Indonesia',
    'about.certNote': 'Sekolah dan kursus makeup',
    'about.portraitSoon': 'Fotonya menyusul ya',
    'about.findMe': 'Kontak & sosmed',
    'about.location': 'Lokasi',
    'about.book': 'Booking sekarang',
    'about.portfolioCta': 'Lihat portofolio',

    'book.eyebrow': 'Form booking',
    'book.title': 'Yuk, booking <em>tanggalmu</em>',
    'book.note':
      'Isi form-nya dengan lengkap ya, terus kirim lewat WhatsApp. Aku cek jadwal dan balas dalam 24 jam.',
    'book.name': 'Nama',
    'book.date': 'Tanggal acara',
    'book.address': 'Alamat',
    'book.addressHint': 'Aku datang ke mana? Rumah, hotel, atau venue.',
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
    'wa.enquiry': 'Aku mau tanya-tanya soal booking makeup.',
    'wa.book': 'Aku mau booking makeup, ini datanya ya:',
  },
}

export const LOCALES = ['en', 'id']
export const DEFAULT_LOCALE = 'en'
