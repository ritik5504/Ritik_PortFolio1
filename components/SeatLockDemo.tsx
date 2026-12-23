"use client";

import React, { useEffect, useState } from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";

type SeatState = "available" | "locked" | "booked";

const INITIAL_BOOKED = new Set(["1A", "1B", "3C", "5D", "7A", "8B"]);
const LOCK_SECONDS = 300; // 5:00
const ROWS = Array.from({ length: 10 }, (_, i) => i + 1);
const COLS = ["A", "B", "C", "D"] as const;

const REFUND_TIERS = [
  { label: "> 24h", pct: "90%", min: 25, max: 48 },
  { label: "12–24h", pct: "75%", min: 12, max: 24 },
  { label: "6–12h", pct: "50%", min: 6, max: 11 },
  { label: "< 6h", pct: "0%", min: 0, max: 5 },
];

function formatCountdown(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function SeatLockDemo() {
  const { reducedMotion } = useSmoothScroll();
  const [lockedSeat, setLockedSeat] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [simMessage, setSimMessage] = useState<string | null>(null);
  const [hours, setHours] = useState(18);

  useEffect(() => {
    if (!lockedSeat || secondsLeft <= 0) {
      if (lockedSeat && secondsLeft <= 0) {
        setLockedSeat(null);
        setSimMessage(null);
      }
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [lockedSeat, secondsLeft]);

  const getSeatState = (seat: string): SeatState => {
    if (INITIAL_BOOKED.has(seat)) return "booked";
    if (lockedSeat === seat) return "locked";
    return "available";
  };

  const handleSeatClick = (seat: string) => {
    const state = getSeatState(seat);
    if (state === "booked") return;
    if (state === "locked") {
      setLockedSeat(null);
      setSecondsLeft(0);
      setSimMessage(null);
      return;
    }
    setLockedSeat(seat);
    setSecondsLeft(LOCK_SECONDS);
    setSimMessage(null);
  };

  const handleSimulateSecondUser = () => {
    if (!lockedSeat) {
      setSimMessage("Lock a seat first to simulate a concurrent request.");
      return;
    }
    setSimMessage(`Rejected: seat ${lockedSeat} already locked`);
  };

  const activeTierIdx =
    hours > 24 ? 0 : hours >= 12 ? 1 : hours >= 6 ? 2 : 3;

  return (
    <div className="mt-6 grid gap-5 border-t border-line pt-5">
      {/* Interactive Seat Lock Map */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-mid">
            Interactive Seat Lock Demo (2+2 · 10 rows)
          </p>
          {lockedSeat ? (
            <span className="font-mono text-[11.5px] text-ink flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full bg-mid ${
                  reducedMotion ? "" : "animate-pulse"
                }`}
              />
              {lockedSeat} locked · {formatCountdown(secondsLeft)}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-mid">
              Click any available seat to lock
            </span>
          )}
        </div>

        {/* Seat grid: 10 rows x 2+2 */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {ROWS.map((row) => (
            <div key={row} className="grid grid-cols-2 gap-1">
              {COLS.map((col) => {
                const seat = `${row}${col}`;
                const state = getSeatState(seat);
                const label = `Seat ${seat}, ${state}`;
                return (
                  <button
                    key={seat}
                    type="button"
                    disabled={state === "booked"}
                    aria-label={label}
                    onClick={() => handleSeatClick(seat)}
                    className={`h-6 rounded-[4px] font-mono text-[9px] leading-none transition-colors border ${
                      state === "available"
                        ? "border-line bg-transparent text-mid hover:border-ink hover:text-ink cursor-pointer"
                        : state === "locked"
                        ? "border-ink bg-ink text-bg cursor-pointer font-medium"
                        : "border-transparent bg-ink/15 text-mid/40 cursor-not-allowed"
                    }`}
                  >
                    {seat}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend + Simulate second user */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-mid">
            <span className="flex items-center gap-1.5">
              <i className="inline-block w-2.5 h-2.5 rounded-[2px] border border-line" />
              Available
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block w-2.5 h-2.5 rounded-[2px] bg-ink" />
              Locked
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block w-2.5 h-2.5 rounded-[2px] bg-ink/15" />
              Booked
            </span>
          </div>

          <button
            type="button"
            onClick={handleSimulateSecondUser}
            className="pill-btn text-[11px] h-[30px] px-3.5"
          >
            Simulate second user
          </button>
        </div>

        {simMessage && (
          <p
            role="status"
            aria-live="polite"
            className="font-mono text-[11px] text-ink border border-line px-3 py-1.5 bg-[rgba(244,241,234,0.03)]"
          >
            {simMessage}
          </p>
        )}
      </div>

      {/* Inline SVG Booking State Machine */}
      <div className="border-t border-line pt-4">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-mid mb-2">
          Booking State Machine
        </p>
        <svg
          viewBox="0 0 600 92"
          className="w-full h-auto"
          role="img"
          aria-label="Booking state machine: AVAILABLE to LOCKED to BOOKED with timer expires and cancel return paths"
        >
          <defs>
            <marker
              id="st-arrow"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#8d8b86" />
            </marker>
          </defs>
          {/* Nodes */}
          <rect x="8" y="20" width="120" height="32" rx="4" fill="none" stroke="rgba(244,241,234,0.35)" />
          <text x="68" y="40" textAnchor="middle" fill="#f4f1ea" fontSize="11" fontFamily="IBM Plex Mono, monospace">AVAILABLE</text>

          <rect x="240" y="20" width="120" height="32" rx="4" fill="none" stroke="#f4f1ea" />
          <text x="300" y="40" textAnchor="middle" fill="#f4f1ea" fontSize="11" fontFamily="IBM Plex Mono, monospace">LOCKED</text>

          <rect x="472" y="20" width="120" height="32" rx="4" fill="rgba(244,241,234,0.08)" stroke="rgba(244,241,234,0.35)" />
          <text x="532" y="40" textAnchor="middle" fill="#f4f1ea" fontSize="11" fontFamily="IBM Plex Mono, monospace">BOOKED</text>

          {/* Forward arrows */}
          <line x1="128" y1="36" x2="236" y2="36" stroke="#8d8b86" strokeWidth="1" markerEnd="url(#st-arrow)" />
          <text x="182" y="29" textAnchor="middle" fill="#8d8b86" fontSize="9" fontFamily="IBM Plex Mono, monospace">select &amp; lock</text>

          <line x1="360" y1="36" x2="468" y2="36" stroke="#8d8b86" strokeWidth="1" markerEnd="url(#st-arrow)" />
          <text x="414" y="29" textAnchor="middle" fill="#8d8b86" fontSize="9" fontFamily="IBM Plex Mono, monospace">confirm</text>

          {/* Return arrows */}
          <path d="M 300 52 L 300 74 L 84 74 L 84 55" fill="none" stroke="#8d8b86" strokeWidth="1" strokeDasharray="3 3" markerEnd="url(#st-arrow)" />
          <text x="192" y="86" textAnchor="middle" fill="#8d8b86" fontSize="9" fontFamily="IBM Plex Mono, monospace">timer expires</text>

          <path d="M 532 52 L 532 74 L 315 74" fill="none" stroke="#8d8b86" strokeWidth="1" strokeDasharray="3 3" />
          <text x="424" y="86" textAnchor="middle" fill="#8d8b86" fontSize="9" fontFamily="IBM Plex Mono, monospace">cancel</text>
        </svg>
      </div>

      {/* Refund Tiers Strip */}
      <div className="border-t border-line pt-4">
        <div className="flex items-center justify-between gap-4 mb-2.5">
          <label
            htmlFor="refund-slider"
            className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-mid"
          >
            Refund Tiers · {hours}h before departure
          </label>
          <input
            id="refund-slider"
            type="range"
            min={0}
            max={48}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-36 accent-[#f4f1ea] cursor-pointer"
          />
        </div>
        <div className="grid grid-cols-4 gap-2">
          {REFUND_TIERS.map((tier, idx) => {
            const active = idx === activeTierIdx;
            return (
              <div
                key={tier.label}
                className={`border px-2.5 py-2 text-center font-mono transition-colors ${
                  active
                    ? "border-ink bg-ink text-bg"
                    : "border-line text-mid"
                }`}
              >
                <div className="text-[10px] opacity-80">{tier.label}</div>
                <div className="text-[13px] font-medium mt-0.5">{tier.pct}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
