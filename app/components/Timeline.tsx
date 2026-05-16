"use client";

import { useEffect, useRef } from "react";

const milestones = [
  {
    year: "1965",
    title: "Familientradition.",
    body:
      "Die Familie Benjamin ist seit 1965 im Gold- und Silberhandwerk tätig — der Grundstein einer Leidenschaft, die über Generationen wächst."
  },
  {
    year: "1995",
    title: "Ankunft in Wiesbaden.",
    body:
      "Martin und Eduard Benjamin eröffnen die erste deutsche Filiale in der Wellritzstraße 35 — der Beginn von Juwelier Benjamin in Deutschland."
  },
  {
    year: "2008",
    title: "Mainz, Lotharstraße.",
    body:
      "Gemeinsam mit Aydin und Binno Benjamin entsteht der zweite Standort in der Mainzer Innenstadt — auf 130 m² für hochwertigen Schmuck und Luxusuhren."
  },
  {
    year: "2010",
    title: "Mainzer Altstadt.",
    body:
      "Aydin Benjamin eröffnet im September die Filiale in der Fischtorstraße 7 und übernimmt im Dezember zusätzlich den Standort in der Lotharstraße."
  },
  {
    year: "2013",
    title: "Langgasse 26.",
    body:
      "Martin Benjamin eröffnet im Mai den heutigen Standort in der Langgasse 26 — mitten im Herzen der Wiesbadener Altstadt."
  },
  {
    year: "Heute",
    title: "Drei Generationen.",
    body:
      "Familiengeführt mit eigener Werkstatt und persönlicher Beratung — Tradition, Handwerk und Vertrauen seit 1965."
  },
  {
    year: "2026",
    title: "Neue Filiale Wilhelmstraße.",
    body:
      "Eröffnung einer zweiten Adresse in der Wiesbadener Wilhelmstraße — ein neues Schaufenster für Couture, Hochzeit und Atelier-Sonderanfertigungen."
  }
];

export default function Timeline() {
  const trackRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const itemsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const track = trackRef.current;
    const line = lineRef.current;
    if (!track || !line) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.6;
      const end = vh * 0.2;
      const total = rect.height + (start - end);
      const scrolled = start - rect.top;
      const p = Math.max(0, Math.min(1, scrolled / total));
      line.style.transform = `scaleY(${p})`;

      itemsRef.current.forEach((el) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const center = r.top + r.height / 2;
        const trigger = vh * 0.7;
        if (center < trigger) {
          el.classList.add("is-active");
        } else {
          el.classList.remove("is-active");
        }
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={trackRef} className="timeline">
      <div className="timeline-axis">
        <span className="timeline-axis-base" />
        <span ref={lineRef} className="timeline-axis-fill" />
      </div>
      <div className="timeline-list">
        {milestones.map((m, i) => (
          <div
            key={m.year}
            ref={(el) => {
              if (el) itemsRef.current[i] = el;
            }}
            className={`timeline-item ${i % 2 === 0 ? "left" : "right"}`}
          >
            <div className="timeline-dot" aria-hidden="true" />
            <div className="timeline-card">
              <span className="timeline-year">{m.year}</span>
              <h3>{m.title}</h3>
              <p>{m.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
