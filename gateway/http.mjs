export async function readBody(request, limit) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const bytes = new Uint8Array(limit);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.byteLength > limit) {
      reader.cancel().catch(() => {});
      return null;
    }
    bytes.set(value, size);
    size += value.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes.subarray(0, size));
}
