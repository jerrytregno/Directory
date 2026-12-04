"use client";

import { useEffect, useRef, useState } from "react";
import { toolsLaunched, USER_BASE, userCount } from "@/lib/live-banner";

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

export function LiveBannerBar({ approved = 0 }: { approved?: number }) {
  const [users, setUsers] = useState(USER_BASE);
  const [tools, setTools] = useState(() => toolsLaunched(approved));
  const [active, setActive] = useState(72);

  useEffect(() => {
    const sync = () => {
      setUsers(userCount());
      setTools(toolsLaunched(approved));
    };
    sync();
    const usersId = window.setInterval(sync, 1000);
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
  }, [approved]);

  const stats = [
    { label: "Users", value: users },
    { label: "Tools launched", value: tools },
    { label: "Active now", value: active },
  ];

  return (
    <section aria-label="Site activity" className="border-b border-line bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-2 px-4 py-3 sm:gap-x-16 sm:px-6 md:gap-x-24">
        {stats.map((stat) => (
          <p key={stat.label} className="flex items-center gap-2 whitespace-nowrap text-sm text-muted">
            <span className="live-dot inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>{stat.label}</span>
            <span className="font-semibold text-ink">
              <FlashingNumber value={stat.value} />
            </span>
          </p>
        ))}
      </div>
    </section>
  );
}
