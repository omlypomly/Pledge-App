"use client";

import { useEffect, useRef } from "react";

const MAX_BILLS = 40;
const PX_PER_BILL = 70;

function Bill() {
  return (
    <svg viewBox="0 0 120 56" width="100%" height="100%" aria-hidden>
      <rect x="1" y="1" width="118" height="54" rx="4" fill="#85bb65" stroke="#3f6e2a" strokeWidth="2" />
      <rect x="7" y="7" width="106" height="42" rx="2" fill="none" stroke="#3f6e2a" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="60" cy="28" r="15" fill="#a9d18e" stroke="#3f6e2a" strokeWidth="1.5" />
      <text x="60" y="35" textAnchor="middle" fontSize="20" fontWeight="800" fill="#2d5220" fontFamily="var(--font-display), sans-serif">$</text>
      <text x="16" y="22" fontSize="11" fontWeight="800" fill="#2d5220" fontFamily="var(--font-display), sans-serif">1</text>
      <text x="98" y="46" fontSize="11" fontWeight="800" fill="#2d5220" fontFamily="var(--font-display), sans-serif">1</text>
    </svg>
  );
}

export function MoneyRain() {
  const layer = useRef<HTMLDivElement>(null);
  const template = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = layer.current;
    const svg = template.current?.innerHTML;
    if (!root || !svg) return;

    let lastY = window.scrollY;
    let carry = 0;

    const drop = () => {
      if (root.childElementCount >= MAX_BILLS) return;
      const bill = document.createElement("div");
      const width = 56 + Math.random() * 40;
      const drift = (Math.random() - 0.5) * 240;
      const spin = (Math.random() - 0.5) * 720;
      const duration = 2600 + Math.random() * 2200;
      bill.innerHTML = svg;
      Object.assign(bill.style, {
        position: "absolute",
        top: "0",
        left: `${Math.random() * 100}%`,
        width: `${width}px`,
        height: `${width * 0.47}px`,
        willChange: "transform",
      });
      root.appendChild(bill);
      const anim = bill.animate(
        [
          { transform: `translate(-50%, -80px) rotate(0deg) rotateX(0deg)` },
          { transform: `translate(calc(-50% + ${drift / 2}px), 50vh) rotate(${spin / 2}deg) rotateX(180deg)`, offset: 0.5 },
          { transform: `translate(calc(-50% + ${drift}px), 110vh) rotate(${spin}deg) rotateX(360deg)` },
        ],
        { duration, easing: "cubic-bezier(.35,.1,.6,1)" },
      );
      anim.onfinish = () => bill.remove();
    };

    const onScroll = () => {
      const y = window.scrollY;
      carry += Math.abs(y - lastY);
      lastY = y;
      while (carry >= PX_PER_BILL) {
        carry -= PX_PER_BILL;
        drop();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div ref={template} hidden>
        <Bill />
      </div>
      <div
        ref={layer}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden [perspective:800px]"
      />
    </>
  );
}
