'use client';

import { useAudio } from '@/context/AudioContext';

export default function PlayerBar() {
  const { currentTrack, isPlaying, progress, pause, resume, seek } = useAudio();

  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      resume();
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percent = clickX / rect.width;
    seek(percent);
  };

  return (
    <div className="player-bar">
      <div className="player-info">
        <div className="player-title">
          {currentTrack?.title || 'Click a track to play'}
        </div>
        <div className="player-artist">
          {currentTrack?.artist && currentTrack.artist !== 'Unknown Artist'
            ? currentTrack.artist
            : currentTrack
            ? ''
            : 'No track selected'}
        </div>
      </div>

      <div className="player-controls-simple">
        <button
          className="play-btn"
          onClick={handlePlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        <div className="progress-container" onClick={handleProgressClick}>
          <div
            className="progress-bar"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
