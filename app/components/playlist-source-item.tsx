import { cn } from "cn";
import { SOURCE_TYPES, type PlaylistSource, type SourceType } from "@/app/components/playlist-sources-list";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input"

type PlaylistSourceItemProps = {
  source: PlaylistSource;
  onChange: (source: PlaylistSource) => void;
  status: "idle" | "changed" | "confirmed";
};

const statusBorder = {
  idle: "border-black",
  changed: "border-blue-500",
  confirmed: "border-green-500",
} as const;

export function PlaylistSourceItem({ source, onChange, status }: PlaylistSourceItemProps) {
  return (
    <div className="flex flex-1 flex-col gap-1 min-w-0">
      <div className="flex items-center gap-2 min-w-0">
      <Combobox
        items={SOURCE_TYPES}
        value={source.type}
        inputValue={source.type}
        onValueChange={(v) => v && onChange({ ...source, type: v })}
      >
        <ComboboxInput readOnly className={cn("w-[130px]", statusBorder[status])} />
        <ComboboxContent>
          <ComboboxList>
            {(t: SourceType) => (
              <ComboboxItem key={t} value={t}>
                {t}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Input
        value={source.guid}
        placeholder="Spotify guid"
        onChange={(e) => onChange({ ...source, guid: e.target.value })}
        className={cn("w-[200px] max-w-[40ch]", statusBorder[status])}
      />
      </div>
      <span className="text-ellipsis overflow-hidden whitespace-nowrap">
        {source.title}
        {source.trackCount !== undefined && ` (count of tracks: ${source.trackCount})`}
      </span>
    </div>
  );
}
