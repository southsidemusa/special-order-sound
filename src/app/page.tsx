'use client';

import { useEffect, useState } from 'react';
import TrackMap from '@/components/Map/TrackMap';
import { useDailyRotation } from '@/hooks/useDailyRotation';
import { Track } from '@/lib/types';

export default function HomePage() {
  const [allTracks, setAllTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const dailyTracks = useDailyRotation(allTracks);

  useEffect(() => {
    async function loadTracks() {
      try {
        const response = await fetch('/data/tracks-organized.json');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const tracks: Track[] = await response.json();
        setAllTracks(tracks);
      } catch (error) {
        console.error('Error loading tracks:', error);
      } finally {
        setLoading(false);
      }
    }

    loadTracks();
  }, []);

  // Use daily rotation if available, otherwise use all tracks
  const tracksToShow = dailyTracks.length > 0 ? dailyTracks : allTracks;

  if (loading) {
    return (
      <div className="loading">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <main className="canvas-container">
      <TrackMap tracks={tracksToShow} />
    </main>
  );
}
