'use client';

import { useEffect, useState } from 'react';
import { WorldData } from '@/lib/types';

export default function WorldPage() {
  const [worldData, setWorldData] = useState<WorldData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWorldData() {
      try {
        const response = await fetch('/data/world.json');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: WorldData = await response.json();
        setWorldData(data);
      } catch (error) {
        console.error('Error loading world data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadWorldData();
  }, []);

  if (loading) {
    return (
      <div className="loading">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <main className="world-container">
      <h1>World</h1>

      <section className="world-section">
        <h2>Socials</h2>
        <div className="links-list">
          {worldData?.socials.map((social) => (
            <a
              key={social.platform}
              href={social.url}
              className="world-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <strong>{social.platform}</strong>
              <span>{social.label}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="world-section">
        <h2>Ecosystem</h2>
        <div className="ecosystem-list">
          {worldData?.ecosystem.map((item) => (
            <a
              key={item.title}
              href={item.url}
              className="ecosystem-item"
              target="_blank"
              rel="noopener noreferrer"
            >
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
