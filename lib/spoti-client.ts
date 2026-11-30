import { spotifyFetch } from "@/lib/request-log";

export type Track = {
  id: string;
  title: string;
  album: string;
  albumId: string;
  albumImage?: string;
  /** Release year of the album. */
  year: number;
  artist: string;
};

const API = "https://api.spotify.com/v1";

type ApiAlbum = { id: string; name: string; release_date: string; images?: { url: string }[] };

type ApiTrack = {
  id: string | null;
  name: string;
  type?: string;
  artists: { name: string }[];
  album?: ApiAlbum;
};

type Page<T> = { items: T[]; next: string | null };

function toTrack(t: ApiTrack | null | undefined, album?: ApiAlbum): Track | null {
  const a = t?.album ?? album;
  if (!t?.id || (t.type && t.type !== "track") || !a) return null;
  return {
    id: t.id,
    title: t.name,
    album: a.name,
    albumId: a.id,
    albumImage: a.images?.[0]?.url,
    year: Number.parseInt(a.release_date.slice(0, 4), 10),
    artist: t.artists.map((x) => x.name).join(", "),
  };
}

async function getJson(url: string, token: string) {
  const res = await spotifyFetch(url, { headers: { Authorization: `Bearer ${token}` } });
  return res.ok ? res.json() : null;
}

async function collectPages<T>(first: Page<T> | null, token: string): Promise<T[]> {
  const items: T[] = [];
  for (let page = first; page; page = page.next ? await getJson(page.next, token) : null) {
    items.push(...page.items);
  }
  return items;
}

/** Returns all tracks of a playlist/album, or the single track. Playlists that Spotify doesn't expose yield []. */
export async function fetchTracks(
  type: "playlist" | "album" | "track",
  id: string,
  data: unknown,
  token: string,
): Promise<Track[]> {
  const toTracks = (items: (Track | null)[]) => items.filter((t): t is Track => t !== null);
  if (type === "track") return toTracks([toTrack(data as ApiTrack)]);
  if (type === "album") {
    const album = data as ApiAlbum & { tracks: Page<ApiTrack> };
    return toTracks((await collectPages(album.tracks, token)).map((t) => toTrack(t, album)));
  }
  const first = await getJson(`${API}/playlists/${id}/items?limit=50`, token);
  const entries = await collectPages<{ item?: ApiTrack | null; track?: ApiTrack | null }>(first, token);
  return toTracks(entries.map((e) => toTrack(e.item ?? e.track)));
}
