/** Sube un archivo al bucket R2 desde el admin (ver /api/admin/upload). */
export async function uploadAdminFile(key: string, body: Blob) {
  const res = await fetch(`/api/admin/upload?key=${encodeURIComponent(key)}`, {
    method: "PUT",
    body,
    headers: { "content-type": body.type || "application/octet-stream" },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? `Error ${res.status}`);
  }
}
