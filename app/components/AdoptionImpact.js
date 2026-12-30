"use client";

import { useEffect, useRef, useState } from "react";
import Link from "./StoreLink";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { petsApi } from "../lib/pets";

export default function AdoptionImpact({ total, story = false }) {
  const Title = story ? "h1" : "h2";
  const [fetchedCount, setFetchedCount] = useState(null);
  const adoptedCount = total === undefined ? fetchedCount : total;
  const section = useRef(null);
  const owner = useRef(null);
  const pet = useRef(null);

  useEffect(() => {
    if (total !== undefined) return;
    let mounted = true;
    petsApi.countAdopted().then((count) => {
      if (mounted) setFetchedCount(count);
    }).catch(() => { /* The adoption links remain available when the count cannot load. */ });

    return () => { mounted = false; };
  }, [total]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        defaults: { ease: "power1.out" },
        scrollTrigger: {
          trigger: section.current,
          start: "clamp(top 94%)",
          end: "clamp(top 55%)",
          scrub: 0.25,
        },
      })
        .from(owner.current, { x: -24 }, 0)
        .from(pet.current, { x: 24 }, 0);
    });

    return () => media.revert();
  }, []);

  return (
    <section ref={section} className="footer-impact" aria-labelledby="footer-impact-title">
      <div className="store-shell footer-impact-inner">
        <span ref={owner} className="footer-impact-art footer-impact-owner" aria-hidden="true" />
        <div className="footer-impact-copy">
          <Title id="footer-impact-title">
            {adoptedCount === null ? (story ? "Pets who found a home" : "Help a pet find a home") : (
              <>
                <span className="footer-impact-count">{adoptedCount.toLocaleString()}</span>{" "}
                {adoptedCount === 1 ? "pet has found a home" : "pets have found a home"}
              </>
            )}
          </Title>
          {story ? (
            <Link href="/adopt" className="store-text-link">Meet adoptable pets</Link>
          ) : (
            <Link href="/pets-found-home" className="store-text-link">See pets who found a home</Link>
          )}
        </div>
        <span ref={pet} className="footer-impact-art footer-impact-pet" aria-hidden="true" />
      </div>
    </section>
  );
}
