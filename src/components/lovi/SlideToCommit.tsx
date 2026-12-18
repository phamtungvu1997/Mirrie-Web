"use client";

import React, { useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";

interface SlideToCommitProps {
  label: string;
  committedLabel: string;
  onCommit: () => void;
  "data-testid"?: string;
}

export function SlideToCommit({
  label,
  committedLabel,
  onCommit,
  "data-testid": testId,
}: SlideToCommitProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [committed, setCommitted] = useState(false);

  function triggerCommit() {
    if (committed) return;
    setCommitted(true);
    setProgress(1);
    setTimeout(() => {
      onCommit();
    }, 260);
  }

  function updateFromClientX(clientX: number) {
    const track = trackRef.current;
    if (!track || committed) return;
    const rect = track.getBoundingClientRect();
    const thumbWidth = 52;
    const maxTravel = Math.max(1, rect.width - thumbWidth - 8);
    const offset = Math.max(0, Math.min(maxTravel, clientX - rect.left - thumbWidth / 2 - 4));
    const ratio = offset / maxTravel;
    setProgress(ratio);
    if (ratio >= 0.78) {
      setDragging(false);
      triggerCommit();
    }
  }

  return (
    <div
      ref={trackRef}
      role="button"
      tabIndex={0}
      data-testid={testId}
      aria-label={label}
      onClick={() => {
        if (!dragging && !committed) triggerCommit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerCommit();
        }
      }}
      onPointerMove={(e) => {
        if (dragging) updateFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        if (dragging && !committed) {
          setDragging(false);
          setProgress(0);
        }
      }}
      onPointerCancel={() => {
        setDragging(false);
        if (!committed) setProgress(0);
      }}
      className="relative h-15 w-full select-none overflow-hidden rounded-full border border-[#5965E8]/20 bg-[#EBE9FB]/65 p-1 shadow-[inset_0_1px_2px_rgba(89,101,232,0.12)] cursor-pointer"
    >
      {/* Dynamic fill */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 rounded-full transition-[width] duration-150"
        style={{
          width: `calc(${Math.round(progress * 100)}% + ${progress > 0 ? "0px" : "0px"})`,
          background: "linear-gradient(90deg, #6A75F0 0%, #5561E3 100%)",
          opacity: committed ? 1 : 0.2 + progress * 0.8,
        }}
      />

      {/* Centered prompt */}
      <span
        className={`pointer-events-none relative z-10 flex h-full w-full items-center justify-center pl-8 text-sm font-semibold transition-colors ${
          committed ? "text-white pl-0" : "text-[#5965E8]"
        }`}
      >
        {committed ? committedLabel : label}
      </span>

      {/* Tactile thumb */}
      <div
        onPointerDown={(e) => {
          e.stopPropagation();
          if (committed) return;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        style={{
          transform: `translateX(${progress * 240}px)`,
          left: "4px",
        }}
        className="absolute top-1 bottom-1 z-20 flex w-[52px] items-center justify-center rounded-full bg-gradient-to-b from-[#6A75F0] to-[#5561E3] text-white shadow-[0_6px_16px_rgba(89,101,232,0.38)] transition-transform duration-100"
      >
        {committed ? <Check className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
      </div>
    </div>
  );
}
