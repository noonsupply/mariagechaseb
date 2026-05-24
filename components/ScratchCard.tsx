"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Photo = { filename: string; key: string; index: number };

export default function ScratchCard() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [scratched, setScratched] = useState<boolean[]>([]);
  const [pct, setPct] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [painting, setPainting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/photos").then((r) => r.json()),
      fetch("/captions.json")
        .then((r) => r.json())
        .catch(() => ({})),
    ]).then(([{ photos: p }, caps]) => {
      setPhotos(p);
      setCaptions(caps);
      setScratched(new Array(p.length).fill(false));
    });
  }, []);

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const W = wrap.clientWidth;
    const H = Math.round(W * 0.72);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    const ctx = canvas.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = "#BEC0C8";
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < W + H; i += 10) {
      ctx.globalAlpha = i % 20 === 0 ? 0.12 : 0.04;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(i - H, 0, 6, H);
    }
    ctx.globalAlpha = 1;

    for (let x = 0; x < W; x += 4) {
      for (let y = 0; y < H; y += 4) {
        if (Math.random() > 0.85) {
          ctx.globalAlpha = 0.07;
          ctx.fillStyle = Math.random() > 0.5 ? "#fff" : "#888";
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#6B6D78";
    ctx.font = `bold ${Math.round(W * 0.05)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("✦  Gratte pour révéler  ✦", W / 2, H / 2 - 10);
    ctx.font = `${Math.round(W * 0.035)}px sans-serif`;
    ctx.fillStyle = "#9395A0";
    ctx.fillText("avec ta souris ou ton doigt", W / 2, H / 2 + 18);

    setPct(0);
    setRevealed(false);
  }, []);

  useEffect(() => {
    if (photos.length === 0) return;
    if (scratched[current]) {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      const W = wrap.clientWidth;
      const H = Math.round(W * 0.72);
      canvas.width = W;
      canvas.height = H;
      canvas.getContext("2d")!.clearRect(0, 0, W, H);
      setPct(100);
      setRevealed(true);
      return;
    }
    initCanvas();
  }, [current, photos.length, initCanvas, scratched]);

  useEffect(() => {
    const ro = new ResizeObserver(() => {
      if (!scratched[current]) initCanvas();
    });
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [initCanvas, current, scratched]);

  function getXY(
    e: React.MouseEvent | React.TouchEvent,
    canvas: HTMLCanvasElement
  ) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function doScratch(e: React.MouseEvent | React.TouchEvent) {
    if (!painting) return;
    e.preventDefault();
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const { x, y } = getXY(e, canvas);

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    const radius = Math.round(canvas.width * 0.09);
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const step = 4 * 4;
    for (let i = 3; i < data.length; i += step) {
      if (data[i] < 128) transparent++;
    }
    const total = (canvas.width * canvas.height) / 4;
    const p = Math.min(100, Math.round((transparent / total) * 100));
    setPct(p);

    if (p > 55 && !revealed) {
      setRevealed(true);
      setScratched((prev) => {
        const next = [...prev];
        next[current] = true;
        return next;
      });
    }
    if (p > 82) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      setPct(100);
    }
  }

  const photo = photos[current];
  const caption = photo
    ? (captions[photo.key] ?? `Souvenir #${photo.index} 💛`)
    : null;

  if (photos.length === 0) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-3xl border-2 border-border bg-card p-6">
        <p className="font-hand text-xl text-muted">
          Dépose tes images dans /public/images/ 📸
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-3xl border-2 border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>
            🎰
          </span>
          <span className="font-hand text-xl text-peach">Gratte le souvenir</span>
        </div>
        <span className="rounded-full bg-[#FFF0F4] px-3 py-1 font-body text-xs text-[#993556]">
          {current + 1} / {photos.length}
        </span>
      </div>

      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden rounded-2xl"
        style={{ background: "#F0E6EA" }}
      >
        {photo && (
          <div className="relative w-full" style={{ aspectRatio: "1.39" }}>
            <Image
              src={photo.filename}
              alt={caption ?? ""}
              fill
              className="object-cover"
              priority
              unoptimized
            />
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="absolute left-0 top-0"
          style={{ cursor: "crosshair", touchAction: "none", borderRadius: 12 }}
          onMouseDown={(e) => {
            setPainting(true);
            doScratch(e);
          }}
          onMouseMove={doScratch}
          onMouseUp={() => setPainting(false)}
          onMouseLeave={() => setPainting(false)}
          onTouchStart={(e) => {
            setPainting(true);
            doScratch(e);
          }}
          onTouchMove={doScratch}
          onTouchEnd={() => setPainting(false)}
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="font-body text-xs text-muted">
            {pct < 30
              ? "Continue..."
              : pct < 60
                ? "Encore un peu !"
                : pct < 100
                  ? "Presque !"
                  : "Révélé !"}
          </span>
          <span className="font-body text-xs text-muted">{pct}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-border">
          <motion.div
            className="h-2 rounded-full"
            style={{ background: "linear-gradient(90deg, #F4436C, #FF8C69)" }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
      </div>

      <AnimatePresence>
        {revealed && caption && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center font-hand text-lg text-dark"
          >
            {caption}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() =>
            setCurrent((c) => (c - 1 + photos.length) % photos.length)
          }
          className="flex-1 rounded-xl border-[1.5px] border-[#F4C0D1] bg-[#FFF0F4] py-2 font-body text-sm font-medium text-rose transition-all hover:scale-105"
        >
          ← Précédente
        </button>

        {!scratched[current] && (
          <button
            type="button"
            onClick={initCanvas}
            className="rounded-xl border border-border bg-transparent px-3 py-2 font-body text-xs text-muted transition-all"
          >
            Reset
          </button>
        )}

        <button
          type="button"
          onClick={() => setCurrent((c) => (c + 1) % photos.length)}
          className="flex-1 rounded-xl border-[1.5px] border-[#F4C0D1] bg-[#FFF0F4] py-2 font-body text-sm font-medium text-rose transition-all hover:scale-105"
        >
          Suivante →
        </button>
      </div>

      <div className="flex justify-center gap-2">
        {photos.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrent(i)}
            className="rounded-full border-0 p-0 transition-all"
            style={{
              width: i === current ? 20 : 8,
              height: 8,
              background: i === current ? "#F4436C" : "#F4C0D1",
              cursor: "pointer",
            }}
            aria-label={`Photo ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
