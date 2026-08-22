const DEFAULT_API_URL = "https://qampus-ai-hub.loca.lt";

export const QAMPUS_API_URL = (
  process.env.EXPO_PUBLIC_QAMPUS_API_URL || DEFAULT_API_URL
).replace(/\/$/, "");

export function qampusApiUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${QAMPUS_API_URL}${normalizedPath}`;
}

export const qampusApiHeaders = {
  "Content-Type": "application/json",
  // LocalTunnel uses this harmless header to skip its browser reminder page.
  "Bypass-Tunnel-Reminder": "true",
};
