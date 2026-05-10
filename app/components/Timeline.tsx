"use client";

import { useEffect, useRef } from "react";

const milestones = [
  {
    year: "1965",
    title: "Die Gründung.",
    body:
      "Yacoub Benjamin eröffnet seine kleine Goldschmiede — der Grundstein einer Familientradition, die bis heute lebendig ist."
  },
  {
    year: "1980er",
    title: "Eigene Werkstatt.",
    body:
      "Die Werkstatt wird Herzstück des Hauses. Sonderanfertigungen, Reparaturen und Trauringe entstehen ausschließlich vor Ort."
  },
  {
    year: "1995",
    title: "Generation Zwei.",
    body:
      "Die zweite Generation übernimmt Verantwortung. Das Haus wächst, ohne seinen handwerklichen Kern zu verlieren."
  },
  {
    year: "2010",
    title: "Wiesbadener Altstadt.",
    body:
      "Der heutige Standort in der Langgasse 26 wird zum festen Anker — mitten im Herzen der Wiesbadener Altstadt."
  },
  {
    year: "2020",
    title: "Diskreter Goldankauf.",
    body:
      "Ankauf von Gold, Silber, Platin und Luxusuhren wird etabliert — persönliche Bewertung statt anonymer Pauschale."
  },
  {
    year: "Heute",
    title: "Drei Generationen.",
    body:
      "Familiengeführt seit 1965 — mit eigener Werkstatt, persönlicher Beratung und einem Versprechen: echtes Handwerk auf höchstem Niveau."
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
