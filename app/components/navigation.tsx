import { Eye, ArrowBigRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type NavigationProps = {
  onReveal: () => void;
  onNext: () => void;
};

export function Navigation({ onReveal, onNext }: NavigationProps) {
  return (
    <div className="flex gap-2">
      <Button size="lg" onClick={onReveal} className="h-12 px-6 text-lg uppercase [&_svg:not([class*='size-'])]:size-6">
        <Eye />
        Reveal
      </Button>
      <Button size="lg" onClick={onNext} className="h-12 px-6 text-lg uppercase [&_svg:not([class*='size-'])]:size-6">
        Next
        <ArrowBigRight />
      </Button>
    </div>
  );
}
