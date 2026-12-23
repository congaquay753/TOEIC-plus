"use client";
import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { formatClock } from "@/lib/exam/time";

const RATES = [0.75, 1, 1.25];

export function AudioPlayer({ src }: { src: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);

  function toggle() {
    const audio = ref.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  function seek(value: number) {
    const audio = ref.current;
    if (!audio) return;
    audio.currentTime = value;
    setTime(value);
  }

  function cycleRate() {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    if (ref.current) ref.current.playbackRate = next;
    setRate(next);
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
      <audio
        ref={ref}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Tạm dừng" : "Phát"}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white"
      >
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </button>
      <span className="w-12 text-xs tabular-nums text-muted">{formatClock(time)}</span>
      <input
        type="range"
        min={0}
        max={Number.isFinite(duration) ? duration : 0}
        step={0.1}
        value={time}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label="Tua audio"
        className="min-w-0 flex-1 accent-brand"
      />
      <span className="w-12 text-xs tabular-nums text-muted">{formatClock(duration)}</span>
      <button type="button" onClick={cycleRate} className="rounded-lg bg-page px-2 py-1 text-xs font-semibold text-brand">
        {rate}x
      </button>
    </div>
  );
}
