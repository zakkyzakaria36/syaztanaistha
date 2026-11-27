# Panduan mengganti konten

Edit `src/content.ts`.

- `name`, `role`, `label`: identitas visual.
- `tagline`, `intro`, `aboutTitle`, `about`, `aboutNote`: copy Bahasa Indonesia.
- `stats.height`, `stats.location`, `stats.availability`: opsional. Ubah ke `null` atau string kosong agar disembunyikan.
- `skills`: array pill kompetensi.
- `categories`: daftar filter galeri.
- `contact`: WhatsApp, template message, email, Instagram, TikTok, dan path Comp Card opsional.

Foto bawaan ada di `public/images/work`. Ubah `fallbackImages` untuk mengganti judul, kategori, alt text, dan urutan foto lokal. Setelah foto Supabase terisi, galeri memakai database sebagai sumber utama.
