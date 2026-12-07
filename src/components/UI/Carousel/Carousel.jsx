import React, { useEffect, useRef, useState } from 'react';

import './Carousel.css';

/**
 * Lightweight horizontal carousel (replaces @brainhubeu/react-carousel,
 * which does not support React 19). Scrolls natively (touch/trackpad/drag
 * friendly), auto-advances by `slidesPerScroll` items every `autoPlay` ms,
 * pauses on hover and wraps back to the start at the end.
 */
const Carousel = ({ slides, itemWidth = 115, slidesPerScroll = 2, autoPlay = 3000 }) => {
    const trackRef = useRef(null);
    const [paused, setPaused] = useState(false);
    const hasSlides = Boolean(slides && slides.length);

    useEffect(() => {
        const track = trackRef.current;
        if (!track || !autoPlay || paused) return undefined;

        const timer = setInterval(() => {
            const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
            track.scrollTo({
                left: atEnd ? 0 : track.scrollLeft + itemWidth * slidesPerScroll,
                behavior: 'smooth',
            });
        }, autoPlay);

        return () => clearInterval(timer);
    }, [autoPlay, paused, itemWidth, slidesPerScroll, hasSlides]);

    if (!hasSlides) return null;

    return (
        <ul
            ref={trackRef}
            className="mmc-carousel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}>
            {slides.map((slide, index) => (
                <li key={slide.key ?? index} className="mmc-carousel-item" style={{ width: itemWidth }}>
                    {slide}
                </li>
            ))}
        </ul>
    );
};

export default Carousel;
