// Small fetch wrapper for the PHP API. Same origin, so the session cookie is sent automatically.
export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const headers: Record<string, string> = { "X-Requested-With": "fetch" };
  let body: BodyInit | undefined;
  if (opts.form) {
    body = opts.form;
  } else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  const method = opts.method ?? (body !== undefined ? "POST" : "GET");
  const res = await fetch(`/api${path}`, { method, headers, body, credentials: "same-origin", cache: "no-store" });
  const raw = await res.text();

  let data: (T & { error?: string }) | null = null;
  try {
    data = JSON.parse(raw) as T & { error?: string };
  } catch {
    data = null;
  }
  if (!data) {
    throw new Error(
      res.status === 404
        ? "API tidak ditemukan (404). Di hosting: pastikan folder api/ sudah diupload. Di lokal: jalankan php -S localhost:8000 server/router.php."
        : `Respons server tidak valid (${res.status}). Cek server PHP dan konfigurasi database.`,
    );
  }
  if (!res.ok) throw new Error(data.error ?? "Permintaan gagal. Coba lagi.");
  return data;
}
