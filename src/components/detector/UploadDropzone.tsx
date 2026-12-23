import { useRef, useState, type DragEvent } from "react";
import { ImageUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCEPTED_IMAGE_TYPES } from "@/lib/analysis";

type Props = {
  onFile: (file: File) => void;
  onReject: (message: string) => void;
};

export function UploadDropzone({ onFile, onReject }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      onReject("That file isn't a PNG or JPG. Please choose a screenshot image.");
      return;
    }
    onFile(file);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    take(event.dataTransfer.files[0]);
  };

  return (
    <label
      htmlFor="screenshot-upload"
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "group flex cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed bg-card px-6 py-14 text-center shadow-soft transition-all sm:py-20",
        "focus-within:border-destructive focus-within:ring-4 focus-within:ring-destructive/15",
        dragging
          ? "scale-[1.01] border-destructive bg-danger-soft"
          : "border-border hover:border-destructive/60 hover:bg-danger-soft/50",
      )}
    >
      <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive text-destructive-foreground shadow-soft transition-transform group-hover:-translate-y-1">
        <ImageUp className="size-8" aria-hidden="true" />
      </span>
      <span className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
        Upload Screenshot
      </span>
      <span className="max-w-sm text-sm text-muted-foreground">
        Drag and drop a checkout or popup screenshot here, or click to choose one. PNG or JPG.
      </span>
      <input
        ref={inputRef}
        id="screenshot-upload"
        type="file"
        accept="image/png,image/jpeg"
        className="sr-only"
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </label>
  );
}
