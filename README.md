# Musse — Model Portfolio

Website portfolio model yang mengutamakan foto: editorial, minimal, mobile-first, dan mudah diperbarui. Dibangun dengan Next.js App Router + TypeScript, Tailwind CSS, Framer Motion, dan Supabase Auth / Postgres / Storage.

## Yang sudah disiapkan

- Homepage satu halaman: sticky nav, hero cutout, selected work, filter kategori, about, skills, contact, dan footer.
- Galeri masonry 2 kolom di HP, 3 kolom tablet, 4 kolom desktop.
- Lightbox fullscreen: tombol navigasi, keyboard `←` / `→` / `Esc`, swipe di layar sentuh, credit foto opsional.
- 16 foto unik dari arsip upload sudah dioptimalkan ke WebP dan menjadi fallback lokal.
- Konten utama website ada di `src/content.ts`.
- Admin di `/admin` dengan Supabase Auth email/password, upload, edit metadata/credit, kategori, urutan, publish/unpublish, dan hapus.
- Foto remote disimpan di Supabase Storage; metadata disimpan di tabel Postgres `photos`.
- SQL migration dengan RLS: publik hanya membaca foto published; perubahan hanya untuk user yang dimasukkan ke `admin_users`.
- Metadata SEO, Open Graph image, robots.txt, sitemap.xml, dan favicon.
- `prefers-reduced-motion`, focus state keyboard, alt text, serta ukuran gambar responsif.

## 1. Jalankan secara lokal

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Di Windows PowerShell, ganti perintah salin file dengan `Copy-Item .env.example .env.local`.

Buka `http://localhost:3000`. Tanpa Supabase credentials, homepage tetap tampil memakai foto lokal. Admin belum bisa login sampai Supabase disiapkan.

## 2. Konfigurasi Supabase

1. Buat project baru di Supabase.
2. Buka **Project Settings → API** (atau Connect) lalu salin **Project URL** dan **Publishable key**.
3. Isi `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Gunakan Publishable key. Jangan pernah menaruh `service_role` / secret key dalam `NEXT_PUBLIC_` atau source code browser.

4. Buka **SQL Editor**, jalankan isi file `supabase/migrations/20261127000000_musse_portfolio.sql`.
5. Buka **Authentication → Users**, buat user admin menggunakan email dan password. Matikan public sign-up pada konfigurasi Auth karena admin website ini memakai allowlist.
6. Salin UUID user yang baru dibuat.
7. Jalankan SQL berikut (ganti UUID):

```sql
insert into public.admin_users (user_id)
values ('UUID-USER-ADMIN');
```

8. Pastikan bucket `portfolio` muncul di **Storage**. Migration sudah membuat bucket publik untuk delivery gambar; policy upload/hapus hanya mengizinkan admin yang ada di `admin_users`.
9. Restart dev server, lalu masuk di `http://localhost:3000/admin`.

### Mengelola konten

- **Foto:** pilih beberapa file, upload, ubah judul, alt text, kategori, tampil/sembunyikan, geser posisi, atau hapus.
- **Credit:** isi nama fotografer, MUA, dan hair/hijab stylist. Tautan HTTPS akan dijadikan link di lightbox.
- **Copy profil:** edit `src/content.ts` untuk tagline, bio, statistik opsional, skill pills, nomor WhatsApp, email, dan sosial. Deploy ulang setelah mengubah file tersebut.
- **Comp card:** tombol download otomatis muncul setelah `contact.compCardPath` di `src/content.ts` diisi dengan path file PDF yang ada di `public/`, misalnya `/downloads/musse-comp-card.pdf`. Tidak ada CV yang dipasang sebagai comp card secara otomatis.

## 3. Environment variables

| Variable | Wajib? | Kegunaan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | untuk admin & galeri DB | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | untuk admin & galeri DB | Publishable key Supabase |
| `NEXT_PUBLIC_SITE_URL` | direkomendasikan | Canonical, sitemap, dan Open Graph |

Situs berjalan dengan fallback lokal ketika dua variabel Supabase belum diisi.

## 4. Deploy ke Vercel

1. Push folder project ini ke repository Git (GitHub/GitLab/Bitbucket).
2. Di Vercel pilih **Add New → Project**, lalu import repository.
3. Framework preset: **Next.js**. Build command default `next build` dan output default biarkan.
4. Tambahkan tiga environment variable di atas pada Vercel Project Settings → Environment Variables. Isi `NEXT_PUBLIC_SITE_URL` dengan domain final, misalnya `https://portfolio-domain-kamu.vercel.app`.
5. Deploy.
6. Di Supabase → Authentication → URL Configuration, set **Site URL** ke domain Vercel dan tambahkan redirect URL `https://DOMAIN-KAMU.vercel.app/**` serta URL preview yang memang akan dipakai.
7. Tes login `/admin`, upload satu foto percobaan, lalu cek homepage dari HP dan WhatsApp link preview.

## Struktur folder

```text
src/
  app/                 # App Router pages, metadata, sitemap, robots, CSS
    admin/             # Admin & login
  components/          # Navbar, Hero, Gallery, Lightbox, About, Contact
    admin/             # Admin login & dashboard
  lib/                 # Supabase clients, data loader, utilities, SEO
  types/               # Shared TypeScript types
  content.ts           # Satu sumber edit teks dan data fallback
public/
  images/work/         # Foto WebP terkompresi
  images/              # Hero cutout
  og-image.jpg         # Social preview
  icons/               # Favicon
supabase/migrations/   # Schema, RLS, dan Storage policies
```

## Catatan penting

- Tidak ada komentar publik atau form pengumpulan data pengunjung.
- Halaman `/admin` tidak diindeks mesin pencari. Selain proteksi halaman, semua operasi data/file juga dikontrol RLS di Supabase.
- Admin tidak memakai service-role key di browser. User harus terdaftar di Auth **dan** `admin_users`.
- Bila ada foto asli yang diunggah melalui admin, foto published dari Supabase menjadi galeri publik. Jika tabel belum tersedia / belum ada foto, website memakai fallback foto lokal.
- Target Lighthouse 90+ bergantung juga pada hosting, jaringan, dan ukuran gambar terbaru; optimasi dasar sudah disiapkan, tetapi angka Lighthouse tetap perlu diukur setelah deploy.
