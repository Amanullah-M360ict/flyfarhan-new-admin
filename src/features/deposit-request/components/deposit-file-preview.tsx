"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { adminPhotoUrl } from "@/features/auth/utils/profile-photo";
export function DepositFilePreview({
  path,
  id,
  onClose,
}: {
  path: string;
  id: number;
  onClose: () => void;
}) {
  const url = adminPhotoUrl(path) || "",
    extension = path.split(/[?#]/)[0].split(".").at(-1)?.toLowerCase();
  const image = [
      "jpg",
      "jpeg",
      "png",
      "gif",
      "webp",
      "avif",
      "bmp",
      "svg",
    ].includes(extension || ""),
    pdf = extension === "pdf";
  const [scale, setScale] = useState(1),
    [rotation, setRotation] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = viewport.current;
    if (!image || !element) return;
    const zoom = (event: WheelEvent) => {
      event.preventDefault();
      setScale((value) =>
        Math.max(0.5, Math.min(5, value + (event.deltaY < 0 ? 0.15 : -0.15))),
      );
    };
    element.addEventListener("wheel", zoom, { passive: false });
    return () => element.removeEventListener("wheel", zoom);
  }, [image]);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-[1000px]">
        <DialogHeader>
          <DialogTitle>Deposit #{id} attachment</DialogTitle>
          <DialogDescription>
            Preview the deposit receipt or open the original file.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          {image && (
            <>
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={scale <= 0.5}
                onClick={() => setScale((value) => Math.max(0.5, value - 0.25))}
              >
                Zoom -
              </Button>
              <span className="text-xs tabular-nums">
                {Math.round(scale * 100)}%
              </span>
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={scale >= 5}
                onClick={() => setScale((value) => Math.min(5, value + 0.25))}
              >
                Zoom +
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setRotation((value) => (value + 90) % 360)}
              >
                Rotate 90?
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => {
                  setScale(1);
                  setRotation(0);
                  viewport.current?.scrollTo({ left: 0, top: 0 });
                }}
              >
                <Icons.refresh className="size-3" />
                Reset
              </Button>
            </>
          )}
          <Button
            size="xs"
            variant="outline"
            render={
              <a
                aria-label="Open original attachment"
                href={url}
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            <Icons.externalLink className="size-3" />
            Open
          </Button>
          <Button
            size="xs"
            variant="outline"
            render={
              <a
                aria-label="Download attachment"
                href={url}
                download
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            <Icons.download className="size-3" />
            Download
          </Button>
        </div>
        {image ? (
          <div
            ref={viewport}
            className="h-[60dvh] overflow-auto rounded-lg border bg-muted/30"
          >
            <div
              className="grid min-h-full min-w-full place-items-center p-4"
              style={{ width: scale > 1 ? scale * 100 + "%" : "100%" }}
            >
              <Image
                src={url}
                alt={"Deposit " + id + " receipt"}
                width={1200}
                height={900}
                unoptimized
                className="h-auto w-full object-contain"
                style={{
                  transform:
                    "rotate(" +
                    rotation +
                    "deg) scale(" +
                    (scale < 1 ? scale : 1) +
                    ")",
                }}
              />
            </div>
          </div>
        ) : pdf ? (
          <object
            data={url}
            type="application/pdf"
            aria-label="Deposit receipt PDF"
            className="h-[65dvh] w-full rounded-lg border"
          >
            <a href={url} target="_blank" rel="noreferrer">
              Open PDF
            </a>
          </object>
        ) : (
          <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
            Preview is unavailable for this file. Use Open or Download.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
