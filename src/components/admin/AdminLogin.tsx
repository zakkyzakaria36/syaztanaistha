"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AdminLogin({ setupState }: { setupState: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(
    setupState === "missing"
      ? "Supabase belum dikonfigurasi. Isi environment variable terlebih dahulu."
      : setupState === "not-allowed"
      ? "Akun ini belum diberi akses admin. Tambahkan user ID ke tabel admin_users."
      : ""
  );
  const [isError, setIsError] = useState(Boolean(setupState));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    const supabase = createClient();
    if (!supabase) {
      setMessage("Supabase belum dikonfigurasi. Periksa .env.local.");
      setIsError(true);
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setMessage("Email atau password tidak cocok. Periksa kembali kredensial admin.");
      setIsError(true);
      setBusy(false);
      return;
    }
    window.location.href = "/admin";
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <Link href="/" className="admin-brand">
          SYAZTA<span>.</span> <small style={{ fontSize: 11, color: "var(--accent)" }}>MUSE STUDIO</small>
        </Link>
        <h1>Admin Login</h1>
        <p>Masuk untuk mengelola foto galeri, urutan portfolio, dan meninjau pesan booking klien.</p>

        {message && (
          <div className={`admin-message ${isError ? "error" : ""}`} role="alert">
            {message}
          </div>
        )}

        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          <div className="field">
            <label htmlFor="email">Email Admin</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            className="button button-accent"
            type="submit"
            disabled={busy}
            style={{ width: "100%", justifyContent: "center", marginTop: 8 }}
          >
            <LockKeyhole size={15} /> {busy ? "Memeriksa kredensial..." : "Masuk ke Studio"}
          </button>
        </form>

        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            color: "var(--muted)",
            marginTop: 24,
          }}
        >
          <ArrowLeft size={13} /> Kembali ke website publik
        </Link>
      </div>
    </div>
  );
}
