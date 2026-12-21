"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

export interface CarouselSlide {
  id: string;
  title: string;
  image: string;
  link: string;
}

interface HeroCarouselProps {
  slides: CarouselSlide[];
  intervalMs?: number;
}

export function HeroCarousel({ slides, intervalMs = 5000 }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = slides.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || isPaused) return;

    const timer = setInterval(goToNext, intervalMs);
    return () => clearInterval(timer);
  }, [count, isPaused, intervalMs, goToNext]);

  if (count === 0) return null;

  return (
    <section aria-label="注目コンテンツ" className="hero-carousel" onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
      <div className="hero-carousel-track" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
        {slides.map((slide) => {
          const isExternal = slide.link.startsWith("http");
          const imgElement = (
            <div className="hero-carousel-media">
              <img src={slide.image || "/no-image.png"} alt={slide.title} className="hero-carousel-img" />
              {slide.title && <div className="hero-carousel-caption">{slide.title}</div>}
            </div>
          );

          return (
            <div key={slide.id} className="hero-carousel-slide">
              {!slide.link ? (
                imgElement
              ) : isExternal ? (
                <a href={slide.link} target="_blank" rel="noopener noreferrer" className="hero-carousel-link">
                  {imgElement}
                </a>
              ) : (
                <Link href={slide.link} className="hero-carousel-link">
                  {imgElement}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button type="button" onClick={goToPrev} aria-label="前のスライド" className="hero-carousel-arrow hero-carousel-arrow--prev">
            ‹
          </button>

          <button type="button" onClick={goToNext} aria-label="次のスライド" className="hero-carousel-arrow hero-carousel-arrow--next">
            ›
          </button>

          <div className="hero-carousel-dots">
            {slides.map((slide, index) => (
              <button key={slide.id} type="button" onClick={() => setCurrentIndex(index)} aria-label={`${index + 1}枚目のスライドへ移動`} className={`hero-carousel-dot ${index === currentIndex ? "is-active" : ""}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
