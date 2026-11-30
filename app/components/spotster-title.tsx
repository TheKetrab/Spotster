import { Bungee } from "next/font/google";
import { cn } from "@/lib/utils";

const bungee = Bungee({ subsets: ["latin"], weight: "400" });

export function SpotsterTitle() {
  return (
    <h1
      className={cn(
        bungee.className,
        "bg-gradient-to-r from-primary via-fuchsia-500 to-primary bg-clip-text text-center text-6xl tracking-wide text-transparent",
      )}
    >
      SPOTSTER
    </h1>
  );
}
