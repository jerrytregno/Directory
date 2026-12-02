"use client";

import { useEffect, useRef, useState } from "react";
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
    <section aria-label="Site activity" className="border-b border-white/10 bg-ink text-white">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-3 gap-2 px-3 py-2.5 sm:px-6">
        <div className="min-w-0 text-center sm:text-left">
          <p className="text-[10px] font-semibold uppercase leading-tight tracking-wide text-white/60 sm:text-xs">Users</p>
          <p className="mt-1 text-lg font-extrabold leading-none tracking-tight sm:text-2xl">
            <FlashingNumber value={users} />
          </p>
        </div>
        <div className="min-w-0 text-center">
          <p className="text-[10px] font-semibold uppercase leading-tight tracking-wide text-white/60 sm:text-xs">Tools launched</p>
          <p className="mt-1 text-lg font-extrabold leading-none tracking-tight sm:text-2xl">
            <FlashingNumber value={tools} />
          </p>
        </div>
        <div className="min-w-0 text-center sm:text-right">
          <p className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase leading-tight tracking-wide text-white/60 sm:justify-end sm:text-xs">
            <span className="live-dot inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
            Active now
          </p>
          <p className="mt-1 text-lg font-extrabold leading-none tracking-tight text-emerald-300 sm:text-2xl">
            <FlashingNumber value={active} />
          </p>
        </div>
      </div>
    </section>
  );
}
