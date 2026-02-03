'use client';

import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import { Track, TrackNode } from '@/lib/types';
import { useAudio } from '@/context/AudioContext';

const GENRE_COLORS: Record<string, string> = {
  Soul: '#e74c3c',
  House: '#3498db',
  Jazz: '#2ecc71',
  Funk: '#f39c12',
  Electronic: '#9b59b6',
  Other: '#95a5a6',
};

interface TrackMapProps {
  tracks: Track[];
}

export default function TrackMap({ tracks }: TrackMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { currentTrack, play } = useAudio();

  // Refs for mutable state
  const nodesRef = useRef<TrackNode[]>([]);
  const simulationRef = useRef<d3.Simulation<TrackNode, undefined> | null>(null);
  const transformRef = useRef({ x: 0, y: 0, k: 1 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const hoveredNodeRef = useRef<TrackNode | null>(null);
  const playingNodeRef = useRef<TrackNode | null>(null);
  const mountedRef = useRef(false);

  // Create nodes from tracks
  const createNodes = useCallback((tracks: Track[]): TrackNode[] => {
    return tracks.map((track) => {
      const importance = Math.random() * 20 + 5;
      const radius = Math.max(15, Math.min(45, 15 + importance));

      return {
        id: track.id,
        title: track.title,
        artist: track.artist,
        genre: track.genre,
        color: GENRE_COLORS[track.genre] || GENRE_COLORS['Other'],
        radius,
        importance,
        data: track,
      };
    });
  }, []);

  // Render function
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    // Get theme background color
    const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#1a1a2e';
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    ctx.save();

    // Apply transform
    ctx.translate(transformRef.current.x, transformRef.current.y);
    ctx.scale(transformRef.current.k, transformRef.current.k);

    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#ffffff';

    // Draw nodes
    for (const node of nodesRef.current) {
      const isHovered = node === hoveredNodeRef.current;
      const isPlaying = node === playingNodeRef.current;

      // Truncate and uppercase title
      let displayTitle = node.title.toUpperCase();
      if (displayTitle.length > 20) {
        displayTitle = displayTitle.substring(0, 17) + '...';
      }

      ctx.globalAlpha = 1.0;
      ctx.fillStyle = textColor;
      ctx.font = '700 14px "Open Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Text shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      // Glow on hover/playing
      if (isHovered || isPlaying) {
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#ffffff';
      }

      ctx.fillText(displayTitle, node.x || 0, node.y || 0);

      // Reset shadow
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.globalAlpha = 1.0;
    }

    ctx.restore();
  }, []);

  // Apply gentle drift
  const applyGentleDrift = useCallback(() => {
    const time = Date.now() * 0.00002;

    nodesRef.current.forEach((node, i) => {
      const motionScale = 0.05;
      const phaseX = i * 0.5;
      const phaseY = i * 0.7;

      const driftX = Math.sin(time + phaseX) * 0.03 * motionScale;
      const driftY = Math.cos(time + phaseY) * 0.03 * motionScale;

      const randomX = (Math.random() - 0.5) * 0.02 * motionScale;
      const randomY = (Math.random() - 0.5) * 0.02 * motionScale;

      node.vx = (node.vx || 0) + driftX + randomX;
      node.vy = (node.vy || 0) + driftY + randomY;

      const maxVelocity = 0.3;
      const currentSpeed = Math.sqrt((node.vx || 0) ** 2 + (node.vy || 0) ** 2);
      if (currentSpeed > maxVelocity) {
        node.vx = ((node.vx || 0) / currentSpeed) * maxVelocity;
        node.vy = ((node.vy || 0) / currentSpeed) * maxVelocity;
      }
    });
  }, []);

  // Wrap around screen
  const wrapAroundScreen = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const halfWidth = width / (2 * transformRef.current.k);
    const halfHeight = height / (2 * transformRef.current.k);

    nodesRef.current.forEach((node) => {
      if ((node.x || 0) > halfWidth + 200) node.x = -halfWidth - 200;
      else if ((node.x || 0) < -halfWidth - 200) node.x = halfWidth + 200;

      if ((node.y || 0) > halfHeight + 200) node.y = -halfHeight - 200;
      else if ((node.y || 0) < -halfHeight - 200) node.y = halfHeight + 200;
    });
  }, []);

  // Setup canvas
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }

    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    transformRef.current.x = rect.width / 2;
    transformRef.current.y = rect.height / 2;
  }, []);

  // Handle hover
  const handleHover = useCallback((e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = (mouseX - transformRef.current.x) / transformRef.current.k;
    const worldY = (mouseY - transformRef.current.y) / transformRef.current.k;

    const previousHovered = hoveredNodeRef.current;
    hoveredNodeRef.current = null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    for (let i = nodesRef.current.length - 1; i >= 0; i--) {
      const node = nodesRef.current[i];

      ctx.font = '700 14px "Open Sans", sans-serif';
      const textMetrics = ctx.measureText(node.title.toUpperCase());
      const textWidth = textMetrics.width;
      const textHeight = 20;

      const halfWidth = textWidth / 2;
      const halfHeight = textHeight / 2;

      if (
        worldX >= (node.x || 0) - halfWidth &&
        worldX <= (node.x || 0) + halfWidth &&
        worldY >= (node.y || 0) - halfHeight &&
        worldY <= (node.y || 0) + halfHeight
      ) {
        hoveredNodeRef.current = node;
        break;
      }
    }

    if (hoveredNodeRef.current !== previousHovered) {
      canvas.style.cursor = hoveredNodeRef.current ? 'pointer' : 'grab';
      render();
    }
  }, [render]);

  // Handle pan
  const handlePan = useCallback((e: MouseEvent) => {
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    transformRef.current.x += dx;
    transformRef.current.y += dy;

    dragStartRef.current = { x: e.clientX, y: e.clientY };
    render();
  }, [render]);

  // Handle zoom
  const handleZoom = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.001;
    const newScale = Math.max(0.5, Math.min(3, transformRef.current.k + delta));
    transformRef.current.k = newScale;
    render();
  }, [render]);

  // Initialize visualization
  useEffect(() => {
    if (tracks.length === 0) return;

    mountedRef.current = true;
    setupCanvas();

    nodesRef.current = createNodes(tracks);

    // Setup D3 simulation
    simulationRef.current = d3
      .forceSimulation(nodesRef.current)
      .force('charge', d3.forceManyBody().strength(-40))
      .force('center', d3.forceCenter(0, 0).strength(0.005))
      .force('collision', d3.forceCollide<TrackNode>().radius((d) => d.radius + 15))
      .alphaDecay(0.0005)
      .velocityDecay(0.6)
      .alphaMin(0.0001)
      .on('tick', () => {
        applyGentleDrift();
        wrapAroundScreen();
        render();
      });

    simulationRef.current.alpha(0.3).restart();

    // Periodic nudge
    const nudgeInterval = setInterval(() => {
      if (simulationRef.current && simulationRef.current.alpha() < 0.02) {
        simulationRef.current.alpha(0.1).restart();
      }
    }, 15000);

    // Resize handler
    const handleResize = () => {
      setupCanvas();
      render();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearInterval(nudgeInterval);
      window.removeEventListener('resize', handleResize);
      if (simulationRef.current) {
        simulationRef.current.stop();
      }
    };
  }, [tracks, createNodes, setupCanvas, applyGentleDrift, wrapAroundScreen, render]);

  // Update playing node when current track changes
  useEffect(() => {
    if (currentTrack) {
      playingNodeRef.current = nodesRef.current.find((n) => n.id === currentTrack.id) || null;
    } else {
      playingNodeRef.current = null;
    }
    render();
  }, [currentTrack, render]);

  // Setup interactions
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mountedRef.current) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        handlePan(e);
      } else {
        handleHover(e);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    };

    const handleMouseUp = (e: MouseEvent) => {
      const moved =
        Math.abs(e.clientX - dragStartRef.current.x) > 20 ||
        Math.abs(e.clientY - dragStartRef.current.y) > 20;

      if (!moved) {
        handleHover(e);
      }

      if (!moved && hoveredNodeRef.current) {
        play(hoveredNodeRef.current.data);
      }

      isDraggingRef.current = false;
      canvas.style.cursor = hoveredNodeRef.current ? 'pointer' : 'grab';
    };

    const handleMouseLeave = () => {
      isDraggingRef.current = false;
      hoveredNodeRef.current = null;
      canvas.style.cursor = 'grab';
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('wheel', handleZoom, { passive: false });

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('wheel', handleZoom);
    };
  }, [tracks, handleHover, handlePan, handleZoom, play]);

  return (
    <canvas
      ref={canvasRef}
      id="map-canvas"
      role="img"
      aria-label="Interactive music genre map"
      className="w-full h-full cursor-grab"
    />
  );
}
