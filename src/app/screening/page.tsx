'use client';

import { useEffect, useState } from 'react';
import { Screening } from '@/lib/types';

export default function ScreeningPage() {
  const [screening, setScreening] = useState<Screening | null>(null);
  const [metaVisible, setMetaVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadScreening() {
      try {
        const response = await fetch('/data/screenings.json');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const screenings: Screening[] = await response.json();
        const activeScreening = screenings.find((s) => s.active);
        setScreening(activeScreening || null);
      } catch (error) {
        console.error('Error loading screening:', error);
      } finally {
        setLoading(false);
      }
    }

    loadScreening();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.location.href = '/';
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="loading">
        <p>Loading...</p>
      </div>
    );
  }

  if (!screening) {
    return (
      <main className="screening-container">
        <div className="video-wrapper">
          <p style={{ color: 'white' }}>No active screening found.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="screening-container">
      <div className="video-wrapper">
        <video
          id="screening-video"
          controls
          preload="metadata"
          aria-label="Featured screening"
        >
          <source src={screening.videoUrl} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      {metaVisible && (
        <div className="screening-meta">
          <h1>{screening.title}</h1>
          <p>{screening.description}</p>
        </div>
      )}

      <button
        className="toggle-meta"
        onClick={() => setMetaVisible(!metaVisible)}
        aria-label={metaVisible ? 'Hide details' : 'Show details'}
      >
        {metaVisible ? 'Hide Info' : 'Info'}
      </button>
    </main>
  );
}
