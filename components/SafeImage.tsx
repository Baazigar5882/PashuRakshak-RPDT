'use client';

import React, { useEffect, useState } from 'react';

export type SafeImageVariant = 'avatar' | 'animal' | 'banner';

export interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  label?: string;
  variant?: SafeImageVariant;
}

function inferVariant(
  src: string,
  explicit?: SafeImageVariant,
  width?: number,
  height?: number
): SafeImageVariant {
  if (explicit) return explicit;
  const lower = (src || '').toLowerCase();
  if (lower.includes('/vets/')) return 'avatar';
  if (lower.includes('/animals/')) return 'animal';
  if ((width && width <= 88) || (height && height <= 88)) return 'animal';
  return 'banner';
}

function extractInitials(text: string): string {
  const cleaned = text
    .replace(/\b(dr|mr|mrs|ms|vet)\.?\b/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return 'SK';
}

function extractTagNumber(src: string, label?: string, alt?: string): string {
  const fromSrc = src.match(/(\d{2,4})/);
  if (fromSrc) return `#${fromSrc[1]}`;
  const fromLabel = (label || alt || '').match(/(\d{2,4})/);
  if (fromLabel) return `#${fromLabel[1]}`;
  return 'TAG';
}

/**
 * Renders a local image from /images/... and gracefully falls back without
 * broken browser icons:
 * - 'avatar': subtle stone monogram badge (e.g. SK)
 * - 'animal': minimal cattle ear-tag badge (e.g. #104)
 * - 'banner': architectural barn/livestock wireframe with expected file path
 */
export function SafeImage({
  src,
  alt,
  className = '',
  width,
  height,
  label,
  variant,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const resolvedVariant = inferVariant(src, variant, width, height);

  if (hasError || !src) {
    if (resolvedVariant === 'avatar') {
      const initials = extractInitials(label || alt || 'S Kulkarni');
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex flex-col items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] select-none ${className}`}
          style={{
            width: width ? `${width}px` : '100%',
            height: height ? `${height}px` : '100%',
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-4 w-4 mb-0.5 text-[var(--text-muted)]"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path
              strokeLinecap="round"
              d="M5.5 19.5c0-3.2 2.9-5.5 6.5-5.5s6.5 2.3 6.5 5.5"
            />
          </svg>
          <span className="text-xs font-bold tracking-tight text-[var(--text-primary)]">
            {initials}
          </span>
        </div>
      );
    }

    if (resolvedVariant === 'animal') {
      const tagText = extractTagNumber(src, label, alt);
      return (
        <div
          role="img"
          aria-label={alt}
          className={`ear-tag-badge relative flex flex-col items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] select-none ${className}`}
          style={{
            width: width ? `${width}px` : '100%',
            height: height ? `${height}px` : '100%',
          }}
        >
          {/* Tiny brass eyelet circle */}
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#E0A952] border border-[#B45309]/60"
          />
          <span className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            TAG
          </span>
          <span className="text-xs font-bold tabular-nums text-[var(--text-primary)] leading-tight">
            {tagText}
          </span>
        </div>
      );
    }

    const cleanSrc = (src || '/images/placeholder.jpg').replace(/^\/+/, '');
    const expectedPath = cleanSrc.startsWith('public/')
      ? cleanSrc
      : `public/${cleanSrc}`;

    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex items-center justify-center overflow-hidden rounded-md border border-dashed border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] ${className}`}
        style={{
          width: width ? `${width}px` : '100%',
          height: height ? `${height}px` : '100%',
          minHeight: height ? undefined : '140px',
        }}
      >
        <svg
          viewBox="0 0 360 180"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="10"
            y="10"
            width="340"
            height="160"
            rx="4"
            fill="var(--bg-canvas)"
            stroke="var(--border-subtle)"
            strokeWidth="1.2"
          />
          <line
            x1="28"
            y1="106"
            x2="332"
            y2="106"
            stroke="var(--border-subtle)"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <g
            transform="translate(116, 30)"
            stroke="var(--text-muted)"
            fill="none"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 42 L28 20 L52 42" />
            <rect x="10" y="42" width="36" height="34" />
            <rect x="22" y="54" width="12" height="22" />
            <path d="M68 56 C68 46 76 42 88 42 L112 42 C118 42 122 46 122 52 L122 64 L118 64 L118 76 M106 64 L106 76 M84 64 L84 76 M74 64 L74 76" />
            <path d="M68 50 L60 46 L58 53 L66 56" />
            <path d="M122 48 L127 56" />
          </g>
          <text
            x="180"
            y="128"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
          >
            Place image at {expectedPath}
          </text>
          <text
            x="180"
            y="146"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontSize="10"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {label || alt}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export default SafeImage;
