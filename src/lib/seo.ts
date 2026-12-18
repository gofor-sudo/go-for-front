export function canonicalUrl(path: string): URL | undefined {
  const value = process.env.SITE_URL;
  if (!value) return undefined;
  try {
    const origin = new URL(value);
    if (!['https:', 'http:'].includes(origin.protocol)) return undefined;
    return new URL(path, origin);
  } catch {
    return undefined;
  }
}
