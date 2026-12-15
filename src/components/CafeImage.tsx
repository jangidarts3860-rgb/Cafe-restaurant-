import React, { useEffect, useRef, useState } from 'react';

interface CafeImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  priority?: boolean;
  darkSurface?: boolean;
  draggable?: boolean;
  fallback?: React.ReactNode;
}

const MAX_RETRIES = 2;

export function CafeImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  wrapperClassName = 'relative h-full w-full overflow-hidden',
  priority = false,
  darkSurface = false,
  draggable = true,
  fallback,
}: CafeImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [failed, setFailed] = useState(false);

  // Reset state when source changes; immediately reveal if already cached in browser
  useEffect(() => {
    setFailed(false);
    setRetryCount(0);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  // Automatic slow-network retry with backoff
  const handleError = () => {
    if (retryCount < MAX_RETRIES) {
      const delay = retryCount === 0 ? 850 : 2000;
      window.setTimeout(() => {
        setRetryCount((prev) => prev + 1);
      }, delay);
    } else {
      setFailed(true);
    }
  };

  // Append lightweight retry token only when recovering from a dropped slow-network packet
  const effectiveSrc =
    retryCount === 0
      ? src
      : `${src}${src.includes('?') ? '&' : '?'}r=${retryCount}`;

  if (failed && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div
      className={`${wrapperClassName} ${
        darkSurface ? 'bg-[#28201B]' : 'bg-[#EFECE6]'
      }`}
    >
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            darkSurface ? 'bg-[#28201B]' : 'bg-[#EFECE6]'
          }`}
        />
      )}

      {!failed ? (
        <img
          ref={imgRef}
          src={effectiveSrc}
          alt={alt}
          draggable={draggable}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={handleError}
          className={`${className} transition-opacity duration-300 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className={`flex h-full w-full items-center justify-center p-4 text-center text-xs font-medium ${
            darkSurface
              ? 'bg-[#28201B] text-[#CFC3B5]'
              : 'bg-[#F2ECE3] text-[#6B574B]'
          }`}
        >
          <span>{alt}</span>
        </div>
      )}
    </div>
  );
}
