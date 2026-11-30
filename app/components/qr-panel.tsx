import type { Track } from "@/lib/spoti-client";

type QrPanelProps = {
  revealed: boolean;
  qrImage: string;
  track: Track | null;
  backgroundColor?: string;
  onClick?: () => void;
};

export function QrPanel({ revealed, qrImage, track, backgroundColor, onClick }: QrPanelProps) {
  const framed = revealed || !track;
  return (
    <div
      className={`flex h-[min(36rem,calc(100vh-14rem))] w-[min(36rem,calc(100vh-14rem))] cursor-pointer items-center justify-center p-2 shadow-lg ${framed ? "border-2 border-black" : ""} ${!track && !revealed ? "bg-white" : ""}`}
      style={{ backgroundColor: framed ? backgroundColor : undefined }}
      onClick={onClick}
    >
      {revealed ? (
        <div className="flex flex-col items-center gap-2 text-center text-lg">
          <p className="text-7xl font-bold">{track?.year ?? "-"}</p>
          {track?.albumImage && (
            // eslint-disable-next-line @next/next/no-img-element -- remote Spotify CDN image
            <img src={track.albumImage} alt={track.album} className="h-60 w-60" />
          )}
          <p className="text-2xl font-semibold">{track?.title ?? "No track"}</p>
          <p>{track?.artist ?? "-"}</p>
          <p className="text-gray-500">{track ? `(${track.album})` : "-"}</p>
        </div>
      ) : track && qrImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- QR image is generated at runtime, not a static asset
        <img src={qrImage} alt="QR code" className="h-80 w-80" />
      ) : null}
    </div>
  );
}
