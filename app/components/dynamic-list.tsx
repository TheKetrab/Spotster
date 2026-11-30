"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CheckIcon, XIcon } from "lucide-react"

type DynamicListProps<T> = {
  items: T[];
  onItemsChange: (items: T[]) => void;
  onAdd: () => T;
  onCommit?: (items: T[]) => void;
  onConfirmItem?: (item: T) => Promise<T>;
  children: (item: T, onItemChange: (value: T) => void, status: "idle" | "changed" | "confirmed") => ReactNode;
};

export function DynamicList<T>({ items, onItemsChange, onAdd, onCommit, onConfirmItem, children }: DynamicListProps<T>) {
  type Status = "idle" | "changed" | "confirmed";
  const [status, setStatus] = useState<Status[]>(() =>
    items.map((_, i) => (i === items.length - 1 ? "idle" : "confirmed")),
  );

  function handleItemChange(index: number, value: T) {
    const nextItems = items.map((item, i) => (i === index ? value : item));
    const isLast = index === items.length - 1;
    const isEmpty = JSON.stringify(value) === JSON.stringify(onAdd());

    if (isLast && !isEmpty) {
      onItemsChange([...nextItems, onAdd()]);
      setStatus((prev) => [...prev.map((flag, i) => (i === index ? "changed" : flag)), "idle"]);
    } else {
      onItemsChange(nextItems);
      setStatus((prev) => prev.map((flag, i) => (i === index ? "changed" : flag)));
    }
  }

  async function handleConfirm(index: number) {
    let nextItems = items;
    if (onConfirmItem) {
      const resolved = await onConfirmItem(items[index]);
      nextItems = items.map((item, i) => (i === index ? resolved : item));
      onItemsChange(nextItems);
    }
    const nextStatus = status.map((flag, i) => (i === index ? "confirmed" : flag)) as Status[];
    setStatus(nextStatus);
    onCommit?.(nextItems.filter((_, i) => nextStatus[i] !== "changed"));
  }

  function handleRemove(index: number) {
    const nextItems = items.filter((_, i) => i !== index);
    const nextStatus = status.filter((_, i) => i !== index);
    onItemsChange(nextItems);
    setStatus(nextStatus);
    onCommit?.(nextItems.filter((_, i) => nextStatus[i] !== "changed"));
  }

  return (
    <div className="flex flex-col gap-1">
      {items.map((item, index) => (
        <div key={index} className="flex grow items-start gap-2 rounded px-2 py-1">
          <span className="flex h-8 items-center">{index+1})</span> 
          <div className="flex flex-1 items-center gap-2 min-w-0">
            {children(item, (value) => handleItemChange(index, value), status[index])}
          </div>
          <div className="flex gap-2 shrink-0">
            {status[index] === "changed"
            ? <Button variant="outline" size="icon"
                onClick={() => handleConfirm(index)}>
                <CheckIcon />
              </Button>
            : null}
            {index != items.length - 1 ? (
              <Button type="button" variant="outline" size="icon" onClick={() => handleRemove(index)}>
                <XIcon />
              </Button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
