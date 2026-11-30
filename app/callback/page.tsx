"use client";

import { useEffect, useState } from "react";
import {
  getCookie,
  setCookie,
  SPOTIFY_CLIENT_ID_COOKIE,
  SPOTIFY_SECRET_COOKIE,
  SPOTIFY_TOKEN_COOKIE,
  SPOTIFY_BASE_PATH,
  SPOTIFY_REDIRECT_URI,
} from "@/lib/cookies";

export default function Callback() {
  const [message, setMessage] = useState("Retrieving Spotify token...");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (!code) {
      setMessage("No code in callback URL.");
      return;
    }
    fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: SPOTIFY_REDIRECT_URI,
        client_id: getCookie(SPOTIFY_CLIENT_ID_COOKIE) ?? "",
        client_secret: getCookie(SPOTIFY_SECRET_COOKIE) ?? "",
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
        const { access_token, expires_in } = await res.json();
        setCookie(SPOTIFY_TOKEN_COOKIE, access_token, expires_in / 86400);
        window.location.replace(`${SPOTIFY_BASE_PATH}/`);
      })
      .catch((e) => setMessage(`Token request failed: ${e.message}`));
  }, []);

  return <p className="p-4">{message}</p>;
}
