import { useState } from "react";
import { RefreshCw, ImageOff } from "lucide-react";
import assetsManifest from "@/generated/assets.json";
import { assetUrl, cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";

interface AssetEntry {
  path: string;
  bytes: number;
  size: string;
  width?: number;
  height?: number;
}

const filesMap = assetsManifest.files as Record<string, AssetEntry>;

interface PaperFrameProps {
  file: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  respectDarkAdapt?: boolean;
}

export function PaperFrame({
  file,
  alt,
  className,
  imgClassName,
  eager = false,
  respectDarkAdapt = true,
}: PaperFrameProps) {
  const darkAdapt = useUiStore((s) => s.darkAdaptCharts);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const meta = filesMap[file];
  const width = meta?.width;
  const height = meta?.height;
  const src = assetUrl(file);
  const applyDark = respectDarkAdapt && darkAdapt;

  if (failed) {
    return (
      <div
        className={cn(
          "flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-[var(--cb-line-2)] bg-[var(--cb-well)] p-6 text-center",
          className,
        )}
      >
        <ImageOff size={24} className="cb-faint" aria-hidden="true" />
        <p className="text-xs font-semibold">Image failed to load</p>
        <p className="cb-faint font-mono text-[11px]">{file}</p>
        <button
          type="button"
          className="cb-btn cb-btn-sm mt-1"
          onClick={() => {
            setFailed(false);
            setLoaded(false);
            setRetryKey((k) => k + 1);
          }}
        >
          <RefreshCw size={13} aria-hidden="true" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn("paper-frame relative", applyDark && "dark-adapt", className)}
      style={width && height ? { aspectRatio: `${width} / ${height}` } : undefined}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-2 animate-pulse rounded-lg bg-slate-200/80"
        />
      )}
      <img
        key={retryKey}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          "block h-full w-full rounded-[8px] object-contain transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0",
          imgClassName,
        )}
      />
    </div>
  );
}
