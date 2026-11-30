"use client";

import { useEffect, useState } from "react";
import { Settings, Music, SendHorizontal, Terminal } from "lucide-react";
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton } from "@/components/ui/code-block";
import { spotifyFetch, useRequestLog } from "@/lib/request-log";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { KeyInputs } from "@/app/components/key-inputs";
import { SongNavigator } from "@/app/components/song-navigator";
import { SpotsterTitle } from "@/app/components/spotster-title";
import { PlaylistSources, resolveTitle, type PlaylistSource } from "@/app/components/playlist-sources-list";
import { type Track } from "@/lib/spoti-client";
import { NullQrGenerator } from "@/lib/qr-generator";
import { getCookie, setCookie, SPOTIFY_CLIENT_ID_COOKIE, SPOTIFY_SECRET_COOKIE, SPOTIFY_TOKEN_COOKIE, SPOTIFY_DEVICE_COOKIE, SPOTIFY_SCOPE, SPOTIFY_REDIRECT_URI, PLAYLIST_GUIDS_COOKIE } from "@/lib/cookies";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const qrGenerator = new NullQrGenerator();
const PRESET_COUNT = 5;
type Preset = { name: string; sources: PlaylistSource[] };
const blank = (): PlaylistSource => ({ guid: "", title: "", type: "playlist" });

export function SpotsterApp() {
  const requests = useRequestLog();
  const [bearerToken, setBearerToken] = useState("");
  const [spotifyClientId, setSpotifyClientId] = useState("");
  const [spotifySecret, setSpotifySecret] = useState("");
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [deviceId, setDeviceId] = useState("");
  const [presets, setPresets] = useState<Preset[]>(() =>
    Array.from({ length: PRESET_COUNT }, () => ({ name: "", sources: [blank()] })),
  );
  const [active, setActive] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [track, setTrack] = useState<Track | null>(null);
  const [doneTrackIds, setDoneTrackIds] = useState<string[]>([]);

  useEffect(() => {
    setSpotifyClientId(getCookie(SPOTIFY_CLIENT_ID_COOKIE) ?? "");
    setSpotifySecret(getCookie(SPOTIFY_SECRET_COOKIE) ?? "");
    const token = getCookie(SPOTIFY_TOKEN_COOKIE);
    setBearerToken(token ?? "");
    if (token) {
      spotifyFetch("https://api.spotify.com/v1/me", { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => setTokenValid(res.status === 200))
        .catch(() => setTokenValid(false));
      spotifyFetch("https://api.spotify.com/v1/me/player", { headers: { Authorization: `Bearer ${token}` } })
        .then(async (res) => {
          const body = await res.text();
          toast.add(
            res.status === 204
              ? { title: "None active device", type: "info" }
              : { title: `/me/player → ${res.status}`, type: res.ok ? "success" : "error" },
          );
          const deviceId = res.status === 200 ? JSON.parse(body).device?.id : undefined;
          if (deviceId) {
            setCookie(SPOTIFY_DEVICE_COOKIE, deviceId);
            setDeviceId(deviceId);
          }
        })
        .catch((e) => toast.add({ title: "/me/player failed", description: String(e), type: "error" }));
    }
    let saved: { active: number; presets: { name: string; sources: { guid: string; type: PlaylistSource["type"] }[] }[] } | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(PLAYLIST_GUIDS_COOKIE) ?? "null");
    } catch {
      // corrupt saved presets: start fresh
    }
    if (saved) {
      const restored = Array.from({ length: PRESET_COUNT }, (_, i) => ({
        name: saved.presets?.[i]?.name ?? "",
        sources: (saved.presets?.[i]?.sources ?? []).map((s) => ({ ...s, title: "" })),
      }));
      const withBlank = (list: PlaylistSource[]) => [...list, blank()];
      setActive(saved.active ?? 0);
      setPresets(restored.map((p) => ({ ...p, sources: withBlank(p.sources) })));
      if (token)
        Promise.all(
          restored.map(async (p) => ({ ...p, sources: withBlank(await Promise.all(p.sources.map(resolveTitle))) })),
        ).then(setPresets);
    }
  }, []);

  const sources = presets[active].sources;
  const presetName = presets[active].name || `Preset ${active + 1}`;

  // React Compiler memoizes these
  const selectedPlaylistsCount = sources.filter((s) => s.guid.trim() !== "").length;

  const byId = new Map<string, Track>();
  for (const s of sources) for (const t of s.tracks ?? []) byId.set(t.id, t);
  const allTracks = [...byId.values()];

  async function handleNext() {
    setRevealed(false);
    const done = new Set(doneTrackIds);
    const pool = allTracks.filter((t) => !done.has(t.id));
    const nextTrack = pool[Math.floor(Math.random() * pool.length)] ?? null;
    setTrack(nextTrack);
    if (nextTrack) setDoneTrackIds((ids) => [...ids, nextTrack.id]);
    else if (allTracks.length) {
      toast.add({ title: "All tracks played - starting over", type: "info" });
      setDoneTrackIds([]);
    }

    const image = await qrGenerator.generateQr(
      nextTrack ? `https://open.spotify.com/track/${nextTrack.id}` : "https://www.example.com",
    );
    setQrImage(image);
  }

  async function handlePlay() {
    if (!track) return;
    let res: Response;
    try {
      res = await spotifyFetch(
      `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`,
      {
        method: "PUT",
        headers: { Authorization: `Bearer ${getCookie(SPOTIFY_TOKEN_COOKIE)}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          context_uri: `spotify:album:${track.albumId}`,
          offset: { uri: `spotify:track:${track.id}` },
        }),
      },
      );
    } catch (e) {
      toast.add({ title: "play failed", description: String(e), type: "error" });
      return;
    }
    if (res.status === 401) {
      setTokenValid(false);
      toast.add({ title: "Token expired - re-authorize with the send button", type: "error" });
    } else if (!res.ok) toast.add({ title: `play → ${res.status}`, description: await res.text(), type: "error" });
  }

  function fetchToken() {
    window.location.href =
      "https://accounts.spotify.com/authorize?" +
      new URLSearchParams({
        response_type: "code",
        client_id: spotifyClientId,
        scope: SPOTIFY_SCOPE,
        redirect_uri: SPOTIFY_REDIRECT_URI,
      });
  }

  function save(nextPresets: Preset[], nextActive: number) {
    setPresets(nextPresets);
    setActive(nextActive);
    localStorage.setItem(
      PLAYLIST_GUIDS_COOKIE,
      JSON.stringify({
        active: nextActive,
        presets: nextPresets.map((p) => ({
          name: p.name,
          sources: p.sources.filter((s) => s.guid.trim() !== "").map(({ guid, type }) => ({ guid, type })),
        })),
      }),
    );
  }

  function updatePreset(patch: Partial<Preset>) {
    save(presets.map((p, i) => (i === active ? { ...p, ...patch } : p)), active);
  }

  return (
    <div className="mx-auto flex h-screen max-w-md flex-col gap-4 p-4">
      <div className="fixed top-4 left-4 z-40 flex flex-row gap-2 sm:flex-col">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" size="icon" />}>
            <Settings />
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>API Keys</DialogTitle>
            </DialogHeader>
            <KeyInputs
              spotifyClientId={spotifyClientId}
              onSpotifyClientIdChange={setSpotifyClientId}
              spotifySecret={spotifySecret}
              onSpotifySecretChange={setSpotifySecret}
            />
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" size="icon" />}>
            <Music />
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Playlist sources</DialogTitle>
            </DialogHeader>
            <Tabs value={active} onValueChange={(v) => save(presets, v as number)}>
              <TabsList className="max-w-full justify-start overflow-x-auto overflow-y-hidden">
                {presets.map((p, i) => (
                  <TabsTrigger key={i} value={i} className="flex-none px-3">
                    {i + 1}) {p.name || "..."}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Input
              value={presets[active].name}
              placeholder={`Preset ${active + 1}`}
              onChange={(e) => updatePreset({ name: e.target.value })}
            />
            <PlaylistSources
              key={active}
              sources={sources}
              onSourcesChange={(next) => updatePreset({ sources: next })}
            />
          </DialogContent>
        </Dialog>
        <Button variant="outline" size="icon" onClick={fetchToken}>
          <SendHorizontal
            className={tokenValid === null ? "" : !tokenValid ? "text-red-500" : deviceId ? "text-green-500" : "text-orange-500"}
          />
        </Button>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" size="icon" aria-label="Console" />}>
            <Terminal />
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Console</DialogTitle>
            </DialogHeader>
            <CodeBlock>
              <CodeBlockContent className="max-h-96">{requests.join("\n") || "No requests yet"}</CodeBlockContent>
            </CodeBlock>
            <CodeBlock>
              <CodeBlockActions>
                <CodeBlockCopyButton value={bearerToken} />
              </CodeBlockActions>
              <CodeBlockContent>{bearerToken ? "*".repeat(12) : "No token"}</CodeBlockContent>
            </CodeBlock>
          </DialogContent>
        </Dialog>
      </div>
      <div className="fixed top-16 right-4 z-40 text-right text-xs opacity-40 sm:top-4 sm:text-sm">
        <p>Preset: {presetName}</p>
        <p>Total tracks count in selected playlists: {allTracks.length}</p>
        <p>Done tracks count: {doneTrackIds.length}</p>
        <p>Selected playlists count: {selectedPlaylistsCount}</p>
        <p>Connected with deviceId: {deviceId}</p>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <SpotsterTitle />
        <SongNavigator
          revealed={revealed}
          qrImage={qrImage}
          track={track}
          onReveal={() => setRevealed((r) => !r)}
          onNext={handleNext}
          onPlay={handlePlay}
        />
      </div>
    </div>
  );
}
