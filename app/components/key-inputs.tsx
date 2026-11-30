import { useState } from "react";
import { cn } from "cn";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { setCookie, SPOTIFY_CLIENT_ID_COOKIE, SPOTIFY_SECRET_COOKIE } from "@/lib/cookies";

type FieldStatus = "idle" | "changed" | "blurred";

const statusBorder: Record<FieldStatus, string> = {
  idle: "",
  changed: "border-blue-500 focus-visible:border-blue-500",
  blurred: "border-green-500 focus-visible:border-green-500",
};

type KeyInputsProps = {
  spotifyClientId: string;
  onSpotifyClientIdChange: (value: string) => void;
  spotifySecret: string;
  onSpotifySecretChange: (value: string) => void;
};

export function KeyInputs({
  spotifyClientId,
  onSpotifyClientIdChange,
  spotifySecret,
  onSpotifySecretChange,
}: KeyInputsProps) {
  const [clientIdStatus, setClientIdStatus] = useState<FieldStatus>("idle");
  const [secretStatus, setSecretStatus] = useState<FieldStatus>("idle");

  return (
    <Card>
      <CardContent>
        <Field>
          <FieldLabel htmlFor="spotify-client-id">Spotify client ID</FieldLabel>
          <Input
            id="spotify-client-id"
            type="password"
            placeholder="Paste your Spotify client ID"
            value={spotifyClientId}
            onChange={(e) => {
              onSpotifyClientIdChange(e.target.value);
              setClientIdStatus("changed");
            }}
            onBlur={() => {
              setClientIdStatus("blurred");
              setCookie(SPOTIFY_CLIENT_ID_COOKIE, spotifyClientId);
            }}
            className={cn(statusBorder[clientIdStatus])}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="spotify-secret">Spotify secret</FieldLabel>
          <Input
            id="spotify-secret"
            type="password"
            placeholder="Paste your Spotify secret"
            value={spotifySecret}
            onChange={(e) => {
              onSpotifySecretChange(e.target.value);
              setSecretStatus("changed");
            }}
            onBlur={() => {
              setSecretStatus("blurred");
              setCookie(SPOTIFY_SECRET_COOKIE, spotifySecret);
            }}
            className={cn(statusBorder[secretStatus])}
          />
        </Field>
      </CardContent>
    </Card>
  );
}
