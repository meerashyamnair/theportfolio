import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { FavoriteAlbum } from '../data/portfolioData';
import './AlbumRail.css';

export interface AlbumRailProps {
  albums: FavoriteAlbum[];
  autoplayMs?: number;
}

type AudioStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'unavailable';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function circularDelta(idx: number, active: number, total: number): number {
  let d = idx - active;
  const half = total / 2;
  if (d > half) d -= total;
  if (d < -half) d += total;
  return d;
}

function AlbumArtwork({ album }: { album: FavoriteAlbum }) {
  const [failed, setFailed] = useState(false);

  if (failed || !album.coverUrl) {
    return (
      <div
        className="album-rail__fallback"
        style={{ backgroundColor: album.labelColor ?? '#1a1714' }}
      >
        <span className="album-rail__fallback-artist">{album.artist}</span>
        <span className="album-rail__fallback-title">{album.title}</span>
      </div>
    );
  }

  return (
    <img
      src={album.coverUrl}
      alt={`${album.title} by ${album.artist} album cover`}
      className="album-rail__cover-img"
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

export const AlbumRail: React.FC<AlbumRailProps> = ({
  albums,
  autoplayMs = 4000,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>('idle');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const total = albums.length;
  const focusedAlbum = albums[activeIndex] ?? albums[0];
  const playingAlbum = playingIndex !== null ? albums[playingIndex] : null;
  const isFocusedExtracted = playingIndex === activeIndex;
  const isFocusedSpinning = isFocusedExtracted && isPlaying;

  // Keep audio element volume & mute synced
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    };
  }, []);

  // Autoplay every 4 seconds (pauses on hover, drag, or while an album vinyl is extracted/playing)
  useEffect(() => {
    if (total <= 1 || isHovered || dragOffset !== 0 || playingIndex !== null) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, autoplayMs);
    return () => window.clearInterval(timer);
  }, [total, autoplayMs, isHovered, dragOffset, playingIndex]);

  const stopAudioCompletely = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  }, []);

  const startAlbumAudio = useCallback(
    async (idx: number) => {
      const album = albums[idx];
      const audio = audioRef.current;
      setActiveIndex(idx);
      setPlayingIndex(idx);
      setCurrentTime(0);

      if (!album?.previewUrl || !audio) {
        stopAudioCompletely();
        setPlayingIndex(idx);
        setAudioStatus('unavailable');
        return;
      }

      if (audio.src !== album.previewUrl) {
        audio.src = album.previewUrl;
        audio.currentTime = 0;
      } else {
        audio.currentTime = 0;
      }

      audio.volume = volume;
      audio.muted = isMuted;
      setAudioStatus('loading');

      try {
        await audio.play();
        setIsPlaying(true);
        setAudioStatus('playing');
      } catch {
        setIsPlaying(false);
        setAudioStatus('unavailable');
      }
    },
    [albums, isMuted, stopAudioCompletely, volume]
  );

  const handleAlbumClick = useCallback(
    async (idx: number) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        return;
      }

      const audio = audioRef.current;

      // Clicking the already extracted album pauses or resumes (or retracts if unavailable)
      if (playingIndex === idx) {
        if (audioStatus === 'unavailable' || !albums[idx]?.previewUrl) {
          stopAudioCompletely();
          setPlayingIndex(null);
          setAudioStatus('idle');
          return;
        }
        if (isPlaying) {
          audio?.pause();
          setIsPlaying(false);
          setAudioStatus('paused');
        } else {
          try {
            await audio?.play();
            setIsPlaying(true);
            setAudioStatus('playing');
          } catch {
            setIsPlaying(false);
            setAudioStatus('unavailable');
          }
        }
        return;
      }

      // Clicking another album stops the previous track, retracts previous vinyl, focuses & plays new album
      stopAudioCompletely();
      await startAlbumAudio(idx);
    },
    [
      albums,
      audioStatus,
      isPlaying,
      playingIndex,
      startAlbumAudio,
      stopAudioCompletely,
    ]
  );

  const stepAlbum = useCallback(
    (dir: -1 | 1) => {
      if (total <= 1) return;
      const next = (activeIndex + dir + total) % total;
      if (playingIndex !== null) {
        stopAudioCompletely();
        setPlayingIndex(null);
        setAudioStatus('idle');
      }
      setActiveIndex(next);
    },
    [activeIndex, playingIndex, stopAudioCompletely, total]
  );

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(1, (e.clientX - rect.left) / (rect.width || 1))
    );
    audio.currentTime = ratio * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  // Drag / Swipe handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      d.moved = true;
      suppressClickRef.current = true;
    }
    if (d.moved) {
      setDragOffset(Math.max(-110, Math.min(110, dx * 0.45)));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    dragRef.current = null;
    setDragOffset(0);

    if (d.moved) {
      if (dx <= -40) stepAlbum(1);
      else if (dx >= 40) stepAlbum(-1);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      className="album-rail"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepAlbum(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepAlbum(1);
        }
      }}
    >
      {/* Shared single HTMLAudioElement — guarantees at most one preview plays at any time */}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (
            Number.isFinite(e.currentTarget.duration) &&
            e.currentTarget.duration > 0
          ) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setPlayingIndex(null);
          setCurrentTime(0);
          setAudioStatus('idle');
        }}
        onError={() => {
          setIsPlaying(false);
          setAudioStatus('unavailable');
        }}
      />

      {/* Horizontal Centered Album Rail Stage */}
      <div
        className="album-rail__stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          className="album-rail__track"
          style={{ transform: `translate3d(${dragOffset}px, 0, 0)` }}
        >
          {albums.map((album, idx) => {
            const delta = circularDelta(idx, activeIndex, total);
            const absDelta = Math.abs(delta);
            const isCenter = delta === 0;
            const isExtracted = playingIndex === idx;
            const isSpinning = isExtracted && isPlaying;
            const isHidden = absDelta >= 3;

            return (
              <div
                key={album.title}
                className={`album-rail__slot ${isCenter ? 'is-center' : ''} ${
                  isExtracted ? 'is-extracted' : ''
                } ${isSpinning ? 'is-spinning' : ''} ${
                  isHidden ? 'is-hidden' : ''
                }`}
                style={
                  {
                    '--rail-delta': delta,
                    '--rail-abs': absDelta,
                    '--label-bg': album.labelColor ?? '#2c251f',
                    '--label-ink': album.labelAccent ?? '#efe9df',
                  } as React.CSSProperties
                }
              >
                <button
                  type="button"
                  className="album-rail__item-btn"
                  onClick={() => handleAlbumClick(idx)}
                  aria-label={
                    isExtracted
                      ? isPlaying
                        ? `Pause ${album.title} by ${album.artist}`
                        : `Resume ${album.title} by ${album.artist}`
                      : `Play preview of ${album.title} by ${album.artist}`
                  }
                  aria-pressed={isExtracted}
                >
                  <span className="album-rail__assembly">
                    {/* Vinyl Record Emerging Horizontally From Behind Right Edge of Sleeve */}
                    <span className="album-vinyl" aria-hidden="true">
                      <span className="album-vinyl__disc">
                        <span className="album-vinyl__grooves" />
                        <span className="album-vinyl__sheen" />
                        <span className="album-vinyl__label">
                          <span className="album-vinyl__label-ring" />
                          <span className="album-vinyl__label-artist">
                            {album.artist}
                          </span>
                          <span className="album-vinyl__label-track">
                            {album.previewTrack ?? album.title}
                          </span>
                          <span className="album-vinyl__label-rpm">
                            33&#8531; RPM
                          </span>
                        </span>
                        <span className="album-vinyl__spindle" />
                      </span>
                    </span>

                    {/* Front Album Cover Sleeve */}
                    <span className="album-rail__sleeve">
                      <AlbumArtwork album={album} />
                      <span className="album-rail__sleeve-edge" aria-hidden="true" />
                      <span
                        className="album-rail__play-badge"
                        aria-hidden="true"
                      >
                        {isSpinning ? (
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <rect x="6.5" y="5" width="3.5" height="14" rx="1" />
                            <rect x="14" y="5" width="3.5" height="14" rx="1" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M7.5 5.25v13.5L18.5 12 7.5 5.25Z" />
                          </svg>
                        )}
                      </span>
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Focused Album Meta + Audio Preview Controls */}
      <div className="album-rail__meta">
        <div className="album-rail__nav-row">
          <button
            type="button"
            className="album-rail__arrow"
            onClick={() => stepAlbum(-1)}
            aria-label="Previous album"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>

          <div className="album-rail__titles">
            <h4 className="album-rail__title">{focusedAlbum.title}</h4>
            <p className="album-rail__artist">
              {focusedAlbum.artist}
              {focusedAlbum.previewTrack && (
                <span className="album-rail__track-name">
                  {' '}
                  &middot; {focusedAlbum.previewTrack}
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            className="album-rail__arrow"
            onClick={() => stepAlbum(1)}
            aria-label="Next album"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        {/* Play/Pause Indicator, Preview Progress Bar & Volume */}
        <div className="album-rail__player">
          <button
            type="button"
            className={`album-rail__play-toggle ${isFocusedSpinning ? 'is-active' : ''}`}
            onClick={() => handleAlbumClick(activeIndex)}
            aria-label={
              isFocusedSpinning
                ? `Pause ${focusedAlbum.title}`
                : `Play ${focusedAlbum.title}`
            }
          >
            {isFocusedSpinning ? (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 5v14l11.5-7L7 5Z" />
              </svg>
            )}
            <span>
              {audioStatus === 'unavailable' && isFocusedExtracted
                ? 'Preview unavailable'
                : audioStatus === 'loading' && isFocusedExtracted
                  ? 'Loading'
                  : isFocusedSpinning
                    ? 'Playing'
                    : isFocusedExtracted
                      ? 'Paused'
                      : 'Play Preview'}
            </span>
          </button>

          <div
            className="album-rail__progress-wrap"
            role="progressbar"
            aria-label="Preview progress"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={handleSeek}
          >
            <div className="album-rail__progress-track">
              <div
                className="album-rail__progress-fill"
                style={{
                  width: `${playingAlbum && isFocusedExtracted ? progressPct : 0}%`,
                }}
              />
            </div>
            <span className="album-rail__time">
              {isFocusedExtracted
                ? `${formatTime(currentTime)} / ${formatTime(duration)}`
                : '0:00 / 0:30'}
            </span>
          </div>

          <div className="album-rail__volume">
            <button
              type="button"
              className="album-rail__mute-btn"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted || volume === 0 ? 'Unmute audio' : 'Mute audio'}
            >
              {isMuted || volume === 0 ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M11 5L6 9H2v6h4l5 4V5Z" />
                  <path d="M22 9l-6 6M16 9l6 6" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M11 5L6 9H2v6h4l5 4V5Z" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
                </svg>
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const next = Number(e.target.value);
                setVolume(next);
                if (next > 0 && isMuted) setIsMuted(false);
              }}
              aria-label="Preview volume"
              className="album-rail__volume-slider"
            />
          </div>
        </div>

        {/* Dot Indicators */}
        <div className="album-rail__dots" role="tablist" aria-label="Choose album">
          {albums.map((album, idx) => (
            <button
              key={album.title}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={album.title}
              className={`album-rail__dot ${
                idx === activeIndex ? 'is-active' : ''
              } ${playingIndex === idx ? 'is-playing' : ''}`}
              onClick={() => {
                if (playingIndex !== null && playingIndex !== idx) {
                  stopAudioCompletely();
                  setPlayingIndex(null);
                  setAudioStatus('idle');
                }
                setActiveIndex(idx);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AlbumRail;
