"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Bird, CatSitting, DogPeeking } from "./PetDrawings";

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
