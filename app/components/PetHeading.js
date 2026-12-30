"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

// Each drawing has a seat line. CSS puts that line on top of the letters.
function CatSitting({ coat = "#f39c4a", dark = "#d4702a", tail = "#e8893a" }) {
  return (
    <svg viewBox="0 0 120 140" className="heading-pet heading-cat" aria-hidden="true">
      <g data-part="tail">
        <path d="M84 92c17 0 20 13 14 24-4 8 0 14 7 13" fill="none" stroke={tail} strokeWidth="9" strokeLinecap="round" />
        <path d="M100 126.5c1 2 3 2.7 5 2.5" fill="none" stroke="#fff4e4" strokeWidth="9" strokeLinecap="round" />
      </g>
      <path d="M33 98c-5-26 6-46 27-46s34 20 29 46z" fill={coat} />
      <path d="M47 98c-3-19 3-31 13-31s16 12 13 31z" fill="#fff4e4" />
      <path d="M35 77l9 2M34 86l9 1M85 77l-8 2M87 86l-9 1" stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
      <g data-part="head">
        <path d="M34 31L33 7c0-3 3-4 5-2l15 13zM86 31l1-24c0-3-3-4-5-2L67 18z" fill={coat} />
        <path d="M39 22l-.5-9 8 7zM81 22l.5-9-8 7z" fill="#f7b8a8" />
        <ellipse cx="60" cy="37" rx="30" ry="24" fill={coat} />
        <path d="M60 14v9M51 15.5l2 7M69 15.5l-2 7" stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="60" cy="47" rx="14" ry="10.5" fill="#fff4e4" />
        <g data-part="eyes" fill="#26132b">
          <ellipse cx="47" cy="36" rx="4" ry="5" /><ellipse cx="73" cy="36" rx="4" ry="5" />
          <circle cx="48.5" cy="34" r="1.4" fill="#fff" /><circle cx="74.5" cy="34" r="1.4" fill="#fff" />
        </g>
        <path d="M56.5 42h7L60 46z" fill="#d9626b" />
        <path d="M60 46c0 5-6 5-7 2M60 46c0 5 6 5 7 2" fill="none" stroke="#26132b" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M40 45l-14-2M40 49l-13 3M80 45l14-2M80 49l13 3" stroke="#8a4a1c" strokeWidth="1.3" strokeLinecap="round" />
      </g>
      <ellipse cx="50" cy="97" rx="9" ry="6" fill="#fff4e4" /><ellipse cx="70" cy="97" rx="9" ry="6" fill="#fff4e4" />
    </svg>
  );
}

function DogPeeking({ coat = "#e9b264", ears = "#b9763a" }) {
  return (
    <svg viewBox="0 0 140 120" className="heading-pet heading-dog" aria-hidden="true">
      <g data-part="head">
        <path d="M32 100C28 48 42 14 70 14s42 34 38 86z" fill={coat} />
        <path d="M70 16c-9 0-9 24-8 38h16c1-14 1-38-8-38z" fill="#fbe6c2" />
        <g data-part="ear"><path d="M43 24C24 22 13 42 16 64c2 13 15 12 20 1 5-12 12-24 7-41z" fill={ears} /></g>
        <path d="M97 24c19-2 30 18 27 40-2 13-15 12-20 1-5-12-12-24-7-41z" fill={ears} />
        <g data-part="eyes" fill="#26132b">
          <circle cx="53" cy="49" r="5" /><circle cx="87" cy="49" r="5" />
          <circle cx="54.8" cy="47" r="1.6" fill="#fff" /><circle cx="88.8" cy="47" r="1.6" fill="#fff" />
        </g>
        <path d="M46 39c3-3 7-3 10-1M84 38c3-2 7-2 10 1" fill="none" stroke={ears} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M63 80h14v9a7 7 0 0 1-14 0z" fill="#ee7f88" />
        <ellipse cx="70" cy="70" rx="21" ry="15" fill="#fbe6c2" />
        <ellipse cx="70" cy="62" rx="8" ry="5.5" fill="#26132b" />
        <path d="M70 67v6M57 74c4 6 11 5 13-1 2 6 9 7 13 1" fill="none" stroke="#26132b" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {[24, 116].map((x) => (
        <g key={x}>
          <rect x={x - 14} y="90" width="28" height="25" rx="12.5" fill="#fbe6c2" stroke="#d99f50" strokeWidth="2" />
          <path d={`M${x - 5} 105v7M${x + 5} 105v7`} stroke="#d99f50" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

function Bird({ body, wing, belly }) {
  return (
    <svg viewBox="0 0 80 80" className="heading-pet heading-bird" aria-hidden="true">
      <path d="M35 66v10M45 66v10M31 77h8M41 77h8" stroke="#d97a1e" strokeWidth="3" strokeLinecap="round" />
      <g data-part="hop">
        <path d="M58 50l17 12-20 3z" fill={wing} />
        <path d="M14 34C14 18 26 9 38 9c16 0 26 13 26 31 0 17-10 28-25 28S14 54 14 34z" fill={body} />
        <path d="M17 42c6-6 17-3 20 7 2 8 0 15-4 18C23 64 17 54 17 42z" fill={belly} />
        <path d="M37 10c-2-5 1-8 4-9M41 10c1-4 4-5 7-5" fill="none" stroke={wing} strokeWidth="3" strokeLinecap="round" />
        <path d="M15 27L3 32l12 5z" fill="#f59a23" />
        <g data-part="eyes" fill="#26132b"><circle cx="26" cy="27" r="3.8" /><circle cx="24.8" cy="25.6" r="1.2" fill="#fff" /></g>
        <g data-part="wing"><path d="M42 34c14-2 21 7 20 20-13 3-23-5-20-20z" fill={wing} /></g>
      </g>
    </svg>
  );
}

const scenes = {
  cat: <><CatSitting /><Bird body="#4aa8d8" wing="#2577a8" belly="#e4f5fc" /></>,
  dog: <><DogPeeking /><Bird body="#7cc05a" wing="#478a36" belly="#fff0a8" /></>,
  all: <><DogPeeking coat="#c98b5e" ears="#7a4a2b" /><CatSitting coat="#9aa3b5" dark="#6c768c" tail="#8790a4" /><Bird body="#f4c430" wing="#d08a12" belly="#fff6d0" /></>,
};

// A section title with animals sitting on its letters
export default function PetHeading({ as: Title = "h2", id, scene, children }) {
  const heading = useRef(null);

  useEffect(() => {
    const element = heading.current;
    const part = (name, root = element) => root.querySelectorAll(`[data-part="${name}"]`);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const loops = [
        gsap.timeline({ repeat: -1, repeatDelay: 3.2, paused: true })
          .to(part("eyes"), { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.09, repeat: 1, yoyo: true, stagger: 0.7 }, 1),
        gsap.timeline({ repeat: -1, repeatDelay: 2.6, paused: true })
          .to(part("hop"), { y: -9, duration: 0.16, ease: "power2.out", repeat: 3, yoyo: true })
          .to(part("wing"), { rotation: -28, transformOrigin: "10% 20%", duration: 0.08, repeat: 7, yoyo: true }, 0),
        gsap.timeline({ repeat: -1, repeatDelay: 2, paused: true })
          .to(part("head"), { rotation: 7, transformOrigin: "50% 90%", duration: 0.5, ease: "power2.inOut" })
          .to(part("head"), { rotation: 0, duration: 0.5, ease: "power2.inOut" }, "+=1.2"),
      ];
      if (part("tail").length) loops.push(gsap.fromTo(part("tail"), { rotation: -7 }, { rotation: 10, transformOrigin: "0% 0%", duration: 1.3, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true }));
      if (part("ear").length) {
        loops.push(gsap.timeline({ repeat: -1, repeatDelay: 2.3, paused: true })
          .to(part("ear"), { rotation: 14, transformOrigin: "90% 5%", duration: 0.14, repeat: 3, yoyo: true }));
      }

      // Rest while off screen
      const observer = new IntersectionObserver(([entry]) => {
        loops.forEach((loop) => (entry.isIntersecting ? loop.play() : loop.pause()));
      });
      observer.observe(element);

      // Point at or tap an animal and it jumps
      function jump(event) {
        const pet = event.target.closest(".heading-pet");
        if (!pet || gsap.isTweening(pet)) return;
        gsap.timeline()
          .to(pet, { y: -16, duration: 0.18, ease: "power2.out" })
          .to(pet, { y: 0, duration: 0.45, ease: "bounce.out" });
      }
      element.addEventListener("pointerover", jump);

      return () => {
        observer.disconnect();
        element.removeEventListener("pointerover", jump);
      };
    });

    return () => media.revert();
  }, []);

  return (
    <Title id={id} ref={heading} className={"pet-heading pet-heading-" + scene}>
      {scenes[scene]}
      <span>{children}</span>
    </Title>
  );
}
