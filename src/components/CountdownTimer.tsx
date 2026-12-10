"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

// Sábado, 09/01/2027 às 14:00 (Horário de Brasília UTC-3)
const TARGET_TIMESTAMP = new Date("2027-01-09T14:00:00-03:00").getTime();

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function calculateTimeLeft(): TimeLeft {
  const diff = TARGET_TIMESTAMP - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    arrived: false,
  };
}

export default function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!timeLeft) {
    return (
      <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">
        {["Dias", "Horas", "Min", "Seg"].map((label) => (
          <div
            key={label}
            className="glass-card silver-border rounded-2xl p-3 sm:p-5 text-center"
          >
            <div className="text-2xl sm:text-4xl font-bold text-white">--</div>
            <div className="mt-1 text-[11px] uppercase tracking-widest text-celeste-400">
              {label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (timeLeft.arrived) {
    return (
      <div className="glass-card silver-border mx-auto max-w-xl rounded-3xl p-6 sm:p-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-celeste-500/20 px-4 py-1.5 text-celeste-300 text-sm font-medium mb-3">
          <Sparkles className="h-4 w-4" /> É hoje!
        </div>
        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
          Chegou o grande dia! Vamos celebrar os 19 anos da Lyvia! 💙✨
        </h3>
      </div>
    );
  }

  const units = [
    { label: "Dias", value: timeLeft.days },
    { label: "Horas", value: timeLeft.hours },
    { label: "Minutos", value: timeLeft.minutes },
    { label: "Segundos", value: timeLeft.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-xl mx-auto">
      {units.map((u) => (
        <div
          key={u.label}
          className="glass-card silver-border rounded-2xl py-4 px-2 sm:p-5 text-center relative overflow-hidden"
        >
          <div className="text-2xl sm:text-4xl font-bold tabular-nums silver-text">
            {String(u.value).padStart(2, "0")}
          </div>
          <div className="mt-1 text-[10px] sm:text-xs font-medium uppercase tracking-widest text-celeste-300">
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}
