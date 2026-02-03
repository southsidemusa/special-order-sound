'use client';

import { useState, useEffect, useRef } from 'react';
import { Track } from '@/lib/types';

const TRACKS_PER_DAY = 30;
const STORAGE_KEY = 'dailyTracks';
const DATE_KEY = 'dailyTracksDate';

function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

function generateNewSelection(allTracks: Track[], today: string): Track[] {
  // Filter to only FLAC files (Soul genre)
  const flacTracks = allTracks.filter((track) => {
    const isFlac = track.audioUrl && track.audioUrl.toLowerCase().endsWith('.flac');
    const isSoul = track.genre === 'Soul';
    return isFlac && isSoul;
  });

  // If not enough Soul tracks, include all FLAC tracks
  const tracksPool = flacTracks.length >= TRACKS_PER_DAY ? flacTracks : allTracks.filter(
    (track) => track.audioUrl && track.audioUrl.toLowerCase().endsWith('.flac')
  );

  // If still not enough, use all tracks
  const finalPool = tracksPool.length > 0 ? tracksPool : allTracks;

  // Shuffle array
  const shuffled = [...finalPool].sort(() => Math.random() - 0.5);

  // Take up to 30 tracks
  const numToSelect = Math.min(TRACKS_PER_DAY, shuffled.length);
  const selected = shuffled.slice(0, numToSelect);

  // Store the selection
  const trackIds = selected.map((track) => track.id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trackIds));
  localStorage.setItem(DATE_KEY, today);

  return selected;
}

function loadDailyTracks(allTracks: Track[]): Track[] {
  if (typeof window === 'undefined' || allTracks.length === 0) return [];

  const today = getTodayDate();
  const storedDate = localStorage.getItem(DATE_KEY);
  const storedTracks = localStorage.getItem(STORAGE_KEY);

  // Check if we have tracks for today
  if (storedDate === today && storedTracks) {
    try {
      const trackIds: string[] = JSON.parse(storedTracks);
      const tracks = allTracks.filter((track) => trackIds.includes(track.id));

      if (tracks.length >= Math.min(TRACKS_PER_DAY, allTracks.length)) {
        return tracks;
      }
    } catch (e) {
      console.error('Error parsing stored tracks:', e);
    }
  }

  // Generate new selection
  return generateNewSelection(allTracks, today);
}

export function useDailyRotation(allTracks: Track[]): Track[] {
  const [dailyTracks, setDailyTracks] = useState<Track[]>([]);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (allTracks.length === 0 || initializedRef.current) return;
    initializedRef.current = true;

    const tracks = loadDailyTracks(allTracks);
    setDailyTracks(tracks);
  }, [allTracks]);

  return dailyTracks;
}

export function forceNewSelection(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(DATE_KEY);
  window.location.reload();
}
