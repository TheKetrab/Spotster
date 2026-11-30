"use client";

import { useState } from "react";
import type { Track } from "@/lib/spoti-client";
import { QrPanel } from "@/app/components/qr-panel";
import { Navigation } from "@/app/components/navigation";

type SongNavigatorProps = {
  revealed: boolean;
  qrImage: string;
  track: Track | null;
  onReveal: () => void;
  onNext: () => void;
  onPlay?: () => void;
};

export function SongNavigator({ revealed, qrImage, track, onReveal, onNext, onPlay }: SongNavigatorProps) {
  const [backgroundColor, setBackgroundColor] = useState<string>();

  function handleReveal() {
    setBackgroundColor("pink");
    onReveal();
  }

  function handleNext() {
    setBackgroundColor(undefined);
    onNext();
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <QrPanel revealed={revealed} qrImage={qrImage} track={track} backgroundColor={backgroundColor} onClick={onPlay} />
      <Navigation onReveal={handleReveal} onNext={handleNext} />
    </div>
  );
}
