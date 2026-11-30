import { useState } from "react";
import { DynamicList } from "@/app/components/dynamic-list";
import { PlaylistSourceItem } from "@/app/components/playlist-source-item";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getCookie, SPOTIFY_TOKEN_COOKIE } from "@/lib/cookies";
import { spotifyFetch } from "@/lib/request-log";
import { fetchTracks, type Track } from "@/lib/spoti-client";

export const SOURCE_TYPES = ["playlist", "album", "track"] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export type PlaylistSource = {
  guid: string;
  title: string;
  trackCount?: number;
  tracks?: Track[];
  type: SourceType;
};

type PlaylistSourcesProps = {
  sources: PlaylistSource[];
  onSourcesChange: (sources: PlaylistSource[]) => void;
};

const ENDPOINT: Record<SourceType, string> = {
  playlist: "playlists",
  album: "albums",
  track: "tracks",
};

export async function resolveTitle(source: PlaylistSource): Promise<PlaylistSource> {
  const guid = source.guid.trim();
  if (!guid) return { ...source, title: "", trackCount: undefined, tracks: [] };
  const token = getCookie(SPOTIFY_TOKEN_COOKIE) ?? "";
  try {
    const res = await spotifyFetch(`https://api.spotify.com/v1/${ENDPOINT[source.type]}/${guid}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return { ...source, title: `Error ${res.status}`, trackCount: undefined, tracks: [] };
    const data = await res.json();
    const tracks = await fetchTracks(source.type, guid, data, token);
    const apiCount =
      source.type === "track" ? 1 : source.type === "album" ? data.total_tracks : (data.items ?? data.tracks)?.total;
    return { ...source, title: data.name, trackCount: apiCount ?? (tracks.length || undefined), tracks };
  } catch {
    return { ...source, title: "Network error", trackCount: undefined, tracks: [] };
  }
}

export function PlaylistSources({ sources, onSourcesChange }: PlaylistSourcesProps) {
  const [draft, setDraft] = useState(sources);

  return (
    <Card>
      <CardContent>
        <DynamicList<PlaylistSource>
          items={draft}
          onItemsChange={setDraft}
          onAdd={() => ({ guid: "", title: "", type: "playlist" })}
          onCommit={onSourcesChange}
          onConfirmItem={resolveTitle}
        >
          {(source, onChange, status) => <PlaylistSourceItem source={source} onChange={onChange} status={status} />}
        </DynamicList>
      </CardContent>
    </Card>
  );
}
