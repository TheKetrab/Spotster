export const SPOTIFY_CLIENT_ID_COOKIE = "spotify-client-id";
export const SPOTIFY_SECRET_COOKIE = "spotify-secret";
export const SPOTIFY_TOKEN_COOKIE = "spotify-token";
export const SPOTIFY_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const SPOTIFY_REDIRECT_URI =
  process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:8888/callback"
    : `https://theketrab.github.io${SPOTIFY_BASE_PATH}/callback/`;
export const SPOTIFY_SCOPE =
  "user-read-private user-read-email playlist-read-private playlist-read-collaborative user-read-playback-state user-modify-playback-state";
export const SPOTIFY_DEVICE_COOKIE = "spotify-device-id";
export const PLAYLIST_GUIDS_COOKIE = "playlist-guids";

export function getCookie(name: string): string | undefined {
  const raw = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")
    .slice(1)
    .join("=");
  return raw ? decodeURIComponent(raw) : undefined;
}

export function setCookie(name: string, value: string, days = 365) {
  document.cookie = `${name}=${encodeURIComponent(value)};path=/;max-age=${days * 24 * 60 * 60}`;
}
