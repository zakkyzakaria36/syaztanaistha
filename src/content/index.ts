import type { PortfolioImage, SiteContent } from "@/types/portfolio";

/**
 * Semua konten statis dan data profil publik dikendalikan dari file ini.
 * Memisahkan konfigurasi konten statis dari database Supabase
 * agar perubahan teks tidak memicu konflik dengan sistem admin.
 */
export const siteContent: SiteContent = {
  name: "SYAZTA",
  stageName: "MUSE",
  role: "FREELANCE MODEL · PORTRAIT, FASHION, BEAUTY & EDITORIAL",
  label: "MODEL PORTFOLIO / 2026",
  greeting: "HI, SAYA SYAZTA.",
  tagline: "Freelance Model — Portrait, Fashion, Beauty & Editorial.",
  intro: "Menghadirkan karakter, keanggunan, dan emosi yang kuat di setiap frame.",
  aboutTitle: "HI, SAYA SYAZTA.",
  aboutBio: [
    "Saya adalah seorang freelance model yang berbasis di Jawa Tengah dengan nama panggung Muse. Aktif berkarya di dunia modeling sejak Oktober 2025, saya mendedikasikan diri untuk menghidupkan setiap konsep visual menjadi karya yang bercerita.",
    "Bagi saya, modeling lebih dari sekadar berpose di depan kamera—ini tentang menyelami mood busana, memahami visi fotografer, dan memancarkan ekspresi yang autentik: dari sentuhan lembut beauty portrait hingga karakter berani high fashion editorial.",
    "Sebagai mitra kerja, saya menjunjung tinggi profesionalisme: tepat waktu, komunikatif, mudah diarahkan, dan sangat menikmati kolaborasi kreatif bersama brand, fotografer, MUA, serta stylist. Saya juga terbuka untuk project pemotretan di luar kota."
  ],
  stats: {
    height: "165 cm",
    location: "Jawa Tengah (Siap Luar Kota)",
    availability: "Available for Collaboration",
  },
  marqueeKeywords: [
    "MODEL",
    "FASHION",
    "BEAUTY",
    "EDITORIAL",
    "PORTRAIT",
    "CASUAL",
    "COMMERCIAL",
    "RUNWAY",
    "CAMPAIGN"
  ],
  categories: ["All", "Portrait", "Fashion", "Beauty", "Editorial", "Casual"],
  services: [
    {
      number: "01",
      title: "Fashion & Portrait Photoshoot",
      description: "Sesi foto lookbook, catalog, brand campaign, dan portrait berkarakter kuat dengan ekspresi adaptif."
    },
    {
      number: "02",
      title: "Beauty & Makeup Photoshoot",
      description: "Close-up portrait untuk produk kosmetik, skincare, tata rias bridal, dan kreasi artistik MUA."
    },
    {
      number: "03",
      title: "Editorial Modeling",
      description: "Eksplorasi konsep konseptual berani, busana avant-garde, dan visual storytelling majalah fashion."
    },
    {
      number: "04",
      title: "Promotional Video",
      description: "Video campaign visual, iklan produk, dan konten bergerak dengan penyampaian dinamis."
    },
    {
      number: "05",
      title: "Transition Video",
      description: "Konten transisi estetik bergaya editorial untuk engagement tinggi di Instagram Reels dan TikTok."
    },
    {
      number: "06",
      title: "Live Session",
      description: "Live streaming interaktif untuk peluncuran produk fashion, review busana, dan sesi brand live."
    },
    {
      number: "07",
      title: "Muslim Fashion Modeling",
      description: "Modeling busana muslimah elegan, modest wear styling, hijab shoot dengan gestur santun dan anggun."
    }
  ],
  processSteps: [
    {
      step: "01",
      title: "Send Your Brief",
      description: "Klien mengirimkan konsep moodboard, kebutuhan visual, lokasi pemotretan, dan perkiraan tanggal pelaksanaan."
    },
    {
      step: "02",
      title: "Confirm Details",
      description: "Kami mendiskusikan ketersediaan jadwal, rincian teknis busana/MUA, serta kesepakatan kerja sama."
    },
    {
      step: "03",
      title: "Let's Create",
      description: "Sesi photoshoot atau produksi video dieksekusi dengan profesional, tepat waktu, dan hasil optimal."
    }
  ],
  faqs: [
    {
      question: "Bagaimana cara melakukan booking?",
      answer: "Anda dapat mengisi formulir booking di website ini atau langsung menghubungi via WhatsApp dengan melampirkan konsep brief, tanggal, dan lokasi proyek."
    },
    {
      question: "Apakah menerima pekerjaan luar kota?",
      answer: "Ya, saya sangat terbuka untuk pekerjaan dan pemotretan di luar kota dengan akomodasi dan transportasi yang disepakati bersama."
    },
    {
      question: "Apakah tersedia untuk live session?",
      answer: "Tentu. Saya siap berpartisipasi dalam live stream shopping, live review produk fashion/beauty, maupun sesi interaktif brand."
    },
    {
      question: "Bagaimana proses penentuan jadwal?",
      answer: "Penentuan jadwal dilakukan berdasarkan ketersediaan tanggal setelah brief dikonfirmasi. Disarankan melakukan booking 1–2 minggu sebelum hari pemotretan."
    },
    {
      question: "Apakah tersedia untuk kolaborasi kreatif (TFP)?",
      answer: "Saya terbuka untuk kolaborasi kreatif terpilih bersama fotografer, MUA, dan desainer jika memiliki moodboard dan konsep editorial yang kuat."
    },
    {
      question: "Bagaimana penggunaan dan credit foto?",
      answer: "Seluruh foto hasil karya bersama diharapkan mencantumkan credit Syazta (@musse_syazta_naistha) dan tim terkait saat dipublikasikan di media sosial atau media promosi."
    }
  ],
  contact: {
    whatsappNumber: "6287847628580",
    whatsappMessage: "Halo Syazta, saya tertarik untuk berdiskusi tentang peluang kerja sama modeling. Boleh saya kirimkan detail brief-nya?",
    email: "syaztanaisthaavianicha@gmail.com",
    instagramHandle: "musse_syazta_naistha",
    tiktokHandle: "musse_syazta",
    compCardPath: "", // Tersedia jika ada file comp card PDF
  },
  footerNote: "Available for selected fashion campaigns, editorials, and creative collaborations.",
};

/** Foto awal dari arsip yang diunggah. Metadata dinamis dapat diperbarui melalui /admin. */
export const fallbackImages: PortfolioImage[] = [
  { id: "local-01", title: "Blue Hour", category: "Fashion", alt: "Syazta mengenakan busana tradisional biru dengan detail aksesori keemasan, tampak dari samping.", src: "/images/work/01-teal-side-profile.webp", aspectRatio: 0.75 },
  { id: "local-02", title: "Golden Ceremony", category: "Editorial", alt: "Potret busana gaun keemasan dengan tata rias dan aksesori formal.", src: "/images/work/02-gold-bridal-standing.webp", aspectRatio: 1 },
  { id: "local-03", title: "Soft Focus", category: "Beauty", alt: "Potret beauty Syazta dengan busana merah muda dan riasan lembut.", src: "/images/work/03-pink-beauty-portrait.webp", aspectRatio: 0.75 },
  { id: "local-04", title: "A Quiet Look", category: "Portrait", alt: "Close-up portrait Syazta dengan busana merah muda dan ekspresi lembut.", src: "/images/work/04-pink-beauty-closeup.webp", aspectRatio: 0.75 },
  { id: "local-05", title: "Champagne Light", category: "Beauty", alt: "Potret Syazta mengenakan gaun champagne dengan detail payet dan aksesori.", src: "/images/work/05-gold-gown-beauty.webp", aspectRatio: 1 },
  { id: "local-06", title: "The Full Look", category: "Fashion", alt: "Foto full-body Syazta dalam busana tradisional biru berlatar studio abu-abu.", src: "/images/work/06-teal-full-look.webp", aspectRatio: 0.75 },
  { id: "local-07", title: "Craft & Detail", category: "Editorial", alt: "Detail busana biru berhias bordir dan ornamen keemasan.", src: "/images/work/07-teal-detail.webp", aspectRatio: 0.75 },
  { id: "local-08", title: "Pearl Portrait", category: "Beauty", alt: "Potret Syazta dengan busana putih dan aksesori bernuansa mutiara.", src: "/images/work/08-white-bridal-portrait.webp", aspectRatio: 0.75 },
  { id: "local-09", title: "Blue Structure", category: "Fashion", alt: "Potret fashion Syazta dengan busana tradisional biru dan latar studio.", src: "/images/work/09-teal-fashion.webp", aspectRatio: 0.75 },
  { id: "local-10", title: "A Traditional Frame", category: "Fashion", alt: "Syazta berpose dalam busana tradisional biru dengan rangkaian bunga melati.", src: "/images/work/10-teal-tradition.webp", aspectRatio: 0.75 },
  { id: "local-11", title: "Ivory Details", category: "Beauty", alt: "Close-up portrait Syazta dengan busana putih dan aksesori kepala keemasan.", src: "/images/work/11-white-bridal-closeup.webp", aspectRatio: 0.75 },
  { id: "local-12", title: "Golden Hour", category: "Editorial", alt: "Syazta mengenakan gaun kuning keemasan dalam sesi foto editorial.", src: "/images/work/12-yellow-gown-editorial.webp", aspectRatio: 1 },
  { id: "local-13", title: "Side Story", category: "Portrait", alt: "Potret samping Syazta dalam busana biru dengan aksesori tradisional.", src: "/images/work/13-teal-profile.webp", aspectRatio: 0.75 },
  { id: "local-14", title: "Pink Reverie", category: "Casual", alt: "Potret Syazta dengan rambut dikepang, aksesori mutiara, dan busana merah muda.", src: "/images/work/14-pink-braids.webp", aspectRatio: 0.75 },
  { id: "local-15", title: "Soft Ivory", category: "Beauty", alt: "Potret close-up Syazta dengan busana putih dan tata rias bernuansa lembut.", src: "/images/work/15-white-bridal.webp", aspectRatio: 0.75 },
  { id: "local-16", title: "The Back View", category: "Editorial", alt: "Tampak belakang busana tradisional biru dengan detail kain panjang.", src: "/images/work/16-teal-back-view.webp", aspectRatio: 0.75 },
];
