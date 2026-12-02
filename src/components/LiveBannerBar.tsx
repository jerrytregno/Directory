"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { USER_BASE, userCount } from "@/lib/live-banner";

function FlashingNumber({ value }: { value: number }) {
  const [flash, setFlash] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setFlash(true);
    const id = window.setTimeout(() => setFlash(false), 700);
    return () => window.clearTimeout(id);
  }, [value]);

  return <span className={`tabular-nums ${flash ? "live-num-flash" : ""}`}>{value.toLocaleString("en-US")}</span>;
}

function Stat({
  label,
  value,
  icon,
  iconClass,
  labelClass,
  numberClass,
  accentClass,
  washClass,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  iconClass: string;
  labelClass: string;
  numberClass: string;
  accentClass: string;
  washClass: string;
}) {
  return (
    <article className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl px-2 pb-3 pt-3.5 text-center shadow-[0_14px_30px_rgba(17,24,39,0.07)] ring-1 ring-black/5 sm:px-5 sm:pb-5 sm:pt-5 sm:text-left ${washClass}`}>
      <span className={`absolute inset-x-0 top-0 h-1 ${accentClass}`} />
      <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-2.5">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white shadow-[0_4px_10px_rgba(17,24,39,0.06)] ring-1 ring-black/5 ${iconClass}`} aria-hidden="true">
          {icon}
        </span>
        <p className={`text-[10px] font-semibold leading-tight sm:text-[13px] ${labelClass}`}>{label}</p>
      </div>
      <p className={`mt-2.5 text-[1.55rem] font-black leading-none tracking-[-0.05em] sm:mt-4 sm:text-[2.65rem] ${numberClass}`}>
        <FlashingNumber value={value} />
      </p>
    </article>
  );
}

export function LiveBannerBar({ tools }: { tools: number }) {
  const [users, setUsers] = useState(USER_BASE);
  const [active, setActive] = useState(72);

  useEffect(() => {
    const syncUsers = () => setUsers(userCount());
    syncUsers();
    const usersId = window.setInterval(syncUsers, 15_000);
    setActive(50 + Math.floor(Math.random() * 51));
    const activeId = window.setInterval(() => {
      setActive((current) => {
        const direction = Math.random() < 0.5 ? -1 : 1;
        const step = 1 + Math.floor(Math.random() * 3);
        return Math.min(100, Math.max(50, current + direction * step));
      });
    }, 5000);
    return () => {
      window.clearInterval(usersId);
      window.clearInterval(activeId);
    };
  }, []);

  return (
    <section aria-label="Site activity" className="px-3 pt-3 sm:px-6">
      <div className="live-frame mx-auto max-w-6xl rounded-[28px] p-px shadow-[0_22px_50px_rgba(67,56,202,0.16)]">
        <div className="live-tray relative z-[1] rounded-[27px] px-2 py-2 sm:px-3 sm:py-3">
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
          <Stat
            label="Users"
            value={users}
            labelClass="text-pine"
            numberClass="text-ink"
            accentClass="bg-pine"
            washClass="bg-[linear-gradient(180deg,#f4f2ff_0%,#ffffff_72%)]"
            iconClass="text-pine"
            icon={
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="8" r="2.4" />
                <path d="M4.5 17.5c.7-2.2 2.4-3.3 4.5-3.3s3.8 1.1 4.5 3.3" strokeLinecap="round" />
                <circle cx="16" cy="9" r="1.8" />
                <path d="M15.2 14.2c1.6.2 2.9 1.1 3.5 2.8" strokeLinecap="round" />
              </svg>
            }
          />
          <Stat
            label="Tools launched"
            value={tools}
            labelClass="text-[#4338ca]"
            numberClass="text-ink"
            accentClass="bg-[#4338ca]"
            washClass="bg-[linear-gradient(180deg,#eef2ff_0%,#ffffff_72%)]"
            iconClass="text-[#4338ca]"
            icon={
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
                <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
                <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
                <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
              </svg>
            }
          />
          <Stat
            label="Active now"
            value={active}
            labelClass="text-emerald-700"
            numberClass="text-emerald-600"
            accentClass="bg-emerald-500"
            washClass="bg-[linear-gradient(180deg,#ecfdf5_0%,#ffffff_70%)]"
            iconClass="text-emerald-600"
            icon={<span className="live-dot h-2 w-2 rounded-full bg-emerald-500" />}
          />
          </div>
        </div>
      </div>
    </section>
  );
}
