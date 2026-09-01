import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Cpu, ArrowUpRight, Zap, Play, Eye, Settings, FileSpreadsheet, Activity } from 'lucide-react';

interface IndustrialHero3DProps {
  lang: 'fa' | 'en';
  onEnterSimulator: () => void;
}

type PipeMaterial = 'hdpe' | 'steel' | 'agricultural' | 'network';

export default function IndustrialHero3D({ lang, onEnterSimulator }: IndustrialHero3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeMaterial, setActiveMaterial] = useState<PipeMaterial>('steel');
  const [isHovered, setIsHovered] = useState(false);
  const isHoveredRef = useRef(false);
  const mousePosRef = useRef({ x: 120, y: 140 });
  const [activeTab, setActiveTab] = useState<'blueprint' | 'wireframe' | 'flow'>('flow');

  // 3D Rotation angles
  const rotationRef = useRef({ x: 0.35, y: -0.5, z: 0 });
  const mouseTargetRef = useRef({ x: 0, y: 0 });

  // Live telemetry metrics (constantly updating with noise for authentic feel)
  const [liveMetrics, setLiveMetrics] = useState({
    flowRate: 42.5,
    pressure: 12.4,
    reynolds: 24500,
    velocity: 2.35
  });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 to 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 to 1
    mouseTargetRef.current = { x: x * 0.18, y: y * 0.18 };
    mousePosRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveMetrics(prev => ({
        flowRate: parseFloat((40 + Math.random() * 5).toFixed(2)),
        pressure: parseFloat((11.8 + Math.random() * 1.2).toFixed(2)),
        reynolds: Math.floor(23800 + Math.random() * 1400),
        velocity: parseFloat((2.1 + Math.random() * 0.5).toFixed(2))
      }));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Separate particle groups for different parts of the connected pipe network
    const mainParticles: Array<{ t: number; speed: number; size: number; offset: number; radiusOffset: number }> = [];
    const verticalParticles: Array<{ t: number; speed: number; size: number; offset: number; radiusOffset: number }> = [];
    const forwardParticles: Array<{ t: number; speed: number; size: number; offset: number; radiusOffset: number }> = [];

    for (let i = 0; i < 18; i++) {
      mainParticles.push({
        t: Math.random(),
        speed: 0.002 + Math.random() * 0.002,
        size: 1.0 + Math.random() * 1.5,
        offset: (Math.random() - 0.5) * 6,
        radiusOffset: Math.random() * 0.7
      });
      verticalParticles.push({
        t: Math.random(),
        speed: 0.003 + Math.random() * 0.002,
        size: 0.8 + Math.random() * 1.2,
        offset: (Math.random() - 0.5) * 4,
        radiusOffset: Math.random() * 0.6
      });
      forwardParticles.push({
        t: Math.random(),
        speed: 0.003 + Math.random() * 0.002,
        size: 0.8 + Math.random() * 1.2,
        offset: (Math.random() - 0.5) * 4,
        radiusOffset: Math.random() * 0.6
      });
    }

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth * window.devicePixelRatio;
        canvas.height = parent.clientHeight * window.devicePixelRatio;
        canvas.style.width = `${parent.clientWidth}px`;
        canvas.style.height = `${parent.clientHeight}px`;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Render Loop
    const render = () => {
      time += 1;
      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;
      
      // CAD Slate Charcoal dark background
      ctx.fillStyle = '#080f19';
      ctx.fillRect(0, 0, width, height);

      // 1. Draw Blueprint fine grid lines
      ctx.strokeStyle = 'rgba(38, 70, 110, 0.12)';
      ctx.lineWidth = 0.5;
      const gridSize = 25;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw Major axis lines with fine ticks
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1;
      
      // X-Axis (Horizontal Center)
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Y-Axis (Vertical Center)
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();

      // Tick marks on Axes
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.font = '7px Courier New';
      for (let x = 0; x < width; x += 50) {
        ctx.fillRect(x, height / 2 - 3, 1, 6);
        if (x !== width / 2 && x % 100 === 0) {
          ctx.fillText(`X:${x - Math.floor(width/2)}`, x + 3, height / 2 + 10);
        }
      }
      for (let y = 0; y < height; y += 50) {
        ctx.fillRect(width / 2 - 3, y, 6, 1);
        if (y !== height / 2 && y % 100 === 0) {
          ctx.fillText(`Y:${Math.floor(height/2) - y}`, width / 2 + 6, y + 3);
        }
      }

      // Origin indicator (0, 0, 0)
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // 3D Matrix Rotation logic
      rotationRef.current.y += (mouseTargetRef.current.x - rotationRef.current.y) * 0.06 + 0.0015;
      rotationRef.current.x += (mouseTargetRef.current.y - rotationRef.current.x) * 0.06;

      const rotX = rotationRef.current.x;
      const rotY = rotationRef.current.y;

      const project = (x: number, y: number, z: number) => {
        let x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
        let z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
        let y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
        let z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
        const focalLength = 400;
        const scale = focalLength / (focalLength + z2);
        return {
          x: width / 2 + x1 * scale,
          y: height / 2 + y2 * scale,
          scale,
          z: z2
        };
      };

      // Helper function to draw a projected cylindrical pipe segment
      const drawCADPipeSegment = (
        p1: { x: number; y: number; z: number },
        p2: { x: number; y: number; z: number },
        radius: number,
        type: PipeMaterial | 'steel'
      ) => {
        const pt1 = project(p1.x, p1.y, p1.z);
        const pt2 = project(p2.x, p2.y, p2.z);

        const dx = pt2.x - pt1.x;
        const dy = pt2.y - pt1.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len < 1) return;

        const nx = -dy / len;
        const ny = dx / len;

        const r1 = radius * pt1.scale;
        const r2 = radius * pt2.scale;

        const c1x = pt1.x + nx * r1;
        const c1y = pt1.y + ny * r1;
        const c2x = pt1.x - nx * r1;
        const c2y = pt1.y - ny * r1;
        const c3x = pt2.x - nx * r2;
        const c3y = pt2.y - ny * r2;
        const c4x = pt2.x + nx * r2;
        const c4y = pt2.y + ny * r2;

        if (activeTab === 'wireframe') {
          // Glow style wireframe
          ctx.strokeStyle = type === 'steel' ? 'rgba(56, 189, 248, 0.85)' : 'rgba(249, 115, 22, 0.85)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(c1x, c1y);
          ctx.lineTo(c4x, c4y);
          ctx.moveTo(c2x, c2y);
          ctx.lineTo(c3x, c3y);
          ctx.stroke();

          // center dash line
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(pt1.x, pt1.y);
          ctx.lineTo(pt2.x, pt2.y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // Standard/Blueprint material shaders
          const grad = ctx.createLinearGradient(c1x, c1y, c2x, c2y);
          if (type === 'steel') {
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(0.25, '#475569');
            grad.addColorStop(0.48, '#e2e8f0');
            grad.addColorStop(0.53, '#ffffff');
            grad.addColorStop(0.72, '#475569');
            grad.addColorStop(1, '#0f172a');
          } else {
            // High fidelity HDPE alloy polymer
            grad.addColorStop(0, '#020617');
            grad.addColorStop(0.25, '#1e293b');
            grad.addColorStop(0.47, '#0f172a');
            grad.addColorStop(0.5, '#f97316'); // co-extrusion strip
            grad.addColorStop(0.54, '#ea580c');
            grad.addColorStop(0.57, '#0f172a');
            grad.addColorStop(0.78, '#1e293b');
            grad.addColorStop(1, '#020617');
          }

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(c1x, c1y);
          ctx.lineTo(c4x, c4y);
          ctx.lineTo(c3x, c3y);
          ctx.lineTo(c2x, c2y);
          ctx.closePath();
          ctx.fill();

          // fine outline for sleek edge structure
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      };

      // Helper to draw projected flanges with bolts
      const drawCADFlange = (pos: { x: number; y: number; z: number }, radius: number, isVertical: boolean) => {
        const pt = project(pos.x, pos.y, pos.z);
        const rOuter = radius * pt.scale;
        const aspect = isVertical ? Math.abs(Math.sin(rotX)) : Math.abs(Math.sin(rotY));

        if (activeTab === 'wireframe') {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (isVertical) {
            ctx.ellipse(pt.x, pt.y, rOuter, rOuter * aspect, 0, 0, Math.PI * 2);
          } else {
            ctx.ellipse(pt.x, pt.y, rOuter * aspect, rOuter, 0, 0, Math.PI * 2);
          }
          ctx.stroke();
        } else {
          // Solid Flange Plate render
          const grad = ctx.createLinearGradient(pt.x - rOuter, pt.y - rOuter, pt.x + rOuter, pt.y + rOuter);
          grad.addColorStop(0, '#334155');
          grad.addColorStop(0.5, '#cbd5e1');
          grad.addColorStop(1, '#1e293b');

          ctx.fillStyle = grad;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          if (isVertical) {
            ctx.ellipse(pt.x, pt.y, rOuter, rOuter * aspect, 0, 0, Math.PI * 2);
          } else {
            ctx.ellipse(pt.x, pt.y, rOuter * aspect, rOuter, 0, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.stroke();

          // Draw flange bolts
          ctx.fillStyle = '#f1f5f9';
          const boltCount = 6;
          for (let i = 0; i < boltCount; i++) {
            const angle = (i * Math.PI * 2) / boltCount;
            let bx = 0;
            let by = 0;
            if (isVertical) {
              bx = pt.x + Math.cos(angle) * rOuter * 0.75;
              by = pt.y + Math.sin(angle) * rOuter * 0.75 * aspect;
            } else {
              bx = pt.x + Math.cos(angle) * rOuter * 0.75 * aspect;
              by = pt.y + Math.sin(angle) * rOuter * 0.75;
            }
            ctx.beginPath();
            ctx.arc(bx, by, 2 * pt.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      };

      // Helper to draw realistic Pressure Gauge with live needle
      const drawCADGauge = (pos: { x: number; y: number; z: number }) => {
        const pt = project(pos.x, pos.y, pos.z);
        const rGauge = 18 * pt.scale;

        // Casing
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rGauge + 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // White Dial Face
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rGauge, 0, Math.PI * 2);
        ctx.fill();

        // Warning Red Zone
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rGauge * 0.85, -Math.PI * 0.2, Math.PI * 0.25);
        ctx.stroke();

        // Black tick marks
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.75;
        for (let a = -Math.PI * 0.8; a <= Math.PI * 0.8; a += Math.PI * 0.2) {
          const tx1 = pt.x + Math.cos(a) * rGauge * 0.78;
          const ty1 = pt.y + Math.sin(a) * rGauge * 0.78;
          const tx2 = pt.x + Math.cos(a) * rGauge * 0.95;
          const ty2 = pt.y + Math.sin(a) * rGauge * 0.95;
          ctx.beginPath();
          ctx.moveTo(tx1, ty1);
          ctx.lineTo(tx2, ty2);
          ctx.stroke();
        }

        // Fluctuating Needle
        const pressurePercent = liveMetrics.pressure / 16;
        const targetNeedleAngle = -Math.PI * 0.75 + pressurePercent * (Math.PI * 1.5) + Math.sin(time * 0.08) * 0.02;
        const nx = pt.x + Math.cos(targetNeedleAngle) * rGauge * 0.72;
        const ny = pt.y + Math.sin(targetNeedleAngle) * rGauge * 0.72;

        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        // Center Pin
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
        ctx.fill();
      };

      // Helper to draw realistic Industrial Valve Wheel
      const drawCADValve = (pos: { x: number; y: number; z: number }) => {
        const pt = project(pos.x, pos.y, pos.z);
        const rWheel = 20 * pt.scale;

        // Outer red wheel ring
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3 * pt.scale;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rWheel, 0, Math.PI * 2);
        ctx.stroke();

        // Dark contour outline
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rWheel + 1.5 * pt.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rWheel - 1.5 * pt.scale, 0, Math.PI * 2);
        ctx.stroke();

        // Valve spokes
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2 * pt.scale;
        const rotationOffset = time * 0.003;
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI) / 2 + rotationOffset;
          const sx = pt.x + Math.cos(angle) * rWheel;
          const sy = pt.y + Math.sin(angle) * rWheel;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }

        // Central brass bolt hub
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4 * pt.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      };

      // Painter's algorithm definitions for depth-sorted rendering
      interface Renderable {
        type: 'pipe' | 'flange' | 'gauge' | 'valve' | 'gauge_stem' | 'valve_stem';
        depth: number;
        data: any;
      }

      const renderables: Renderable[] = [];

      const addPipe = (p1: any, p2: any, radius: number, key: string) => {
        const midZ = (p1.z + p2.z) / 2;
        const midY = (p1.y + p2.y) / 2;
        const midX = (p1.x + p2.x) / 2;
        const pt = project(midX, midY, midZ);
        renderables.push({ type: 'pipe', depth: pt.z, data: { p1, p2, radius, key } });
      };

      const addFlange = (pos: any, radius: number, isVertical: boolean) => {
        const pt = project(pos.x, pos.y, pos.z);
        renderables.push({ type: 'flange', depth: pt.z, data: { pos, radius, isVertical } });
      };

      const addGaugeStem = (p1: any, p2: any, radius: number) => {
        const pt = project((p1.x + p2.x)/2, (p1.y + p2.y)/2, (p1.z + p2.z)/2);
        renderables.push({ type: 'gauge_stem', depth: pt.z, data: { p1, p2, radius } });
      };

      const addValveStem = (p1: any, p2: any, radius: number) => {
        const pt = project((p1.x + p2.x)/2, (p1.y + p2.y)/2, (p1.z + p2.z)/2);
        renderables.push({ type: 'valve_stem', depth: pt.z, data: { p1, p2, radius } });
      };

      const addGauge = (pos: any) => {
        const pt = project(pos.x, pos.y, pos.z);
        renderables.push({ type: 'gauge', depth: pt.z, data: { pos } });
      };

      const addValve = (pos: any) => {
        const pt = project(pos.x, pos.y, pos.z);
        renderables.push({ type: 'valve', depth: pt.z, data: { pos } });
      };

      // 1. Core Interconnected Pipeline Configuration
      // Main horizontal pipeline running X:[-140 to 140] subdivided to solve 3D clipping overlapping artifacts
      addPipe({ x: -140, y: 0, z: 0 }, { x: -45, y: 0, z: 0 }, 18, 'main_left');
      addPipe({ x: -45, y: 0, z: 0 }, { x: 45, y: 0, z: 0 }, 18, 'main_center');
      addPipe({ x: 45, y: 0, z: 0 }, { x: 140, y: 0, z: 0 }, 18, 'main_right');

      // Vertical Branch pipeline going up Y:[0 to -70]
      addPipe({ x: -45, y: 0, z: 0 }, { x: -45, y: -75, z: 0 }, 13, 'vertical');

      // Forward Branch pipeline coming out Z:[0 to 65]
      addPipe({ x: 45, y: 0, z: 0 }, { x: 45, y: 0, z: 65 }, 13, 'forward');

      // 2. Connector Flanges
      addFlange({ x: -90, y: 0, z: 0 }, 25, false);
      addFlange({ x: 90, y: 0, z: 0 }, 25, false);
      addFlange({ x: -45, y: -45, z: 0 }, 18, true);

      // 3. Gauge stem and valve shaft
      addGaugeStem({ x: 45, y: 0, z: 45 }, { x: 45, y: -22, z: 45 }, 3.5);
      addValveStem({ x: -45, y: -30, z: 0 }, { x: -45, y: -30, z: 20 }, 4);

      // 4. Instrumentation overlays
      addGauge({ x: 45, y: -29, z: 45 });
      addValve({ x: -45, y: -30, z: 20 });

      // Painter's sorting logic: further elements get drawn first (higher depth value)
      renderables.sort((a, b) => b.depth - a.depth);

      // Render the sorted items
      renderables.forEach(item => {
        if (item.type === 'pipe') {
          const { p1, p2, radius, key } = item.data;
          drawCADPipeSegment(p1, p2, radius, activeMaterial);

          // Internal flow particle animation
          if (activeTab === 'flow') {
            let particlesToUse = mainParticles;
            let ratioStart = 0;
            let ratioEnd = 1;

            if (key === 'main_left') {
              particlesToUse = mainParticles; ratioStart = 0; ratioEnd = 0.33;
            } else if (key === 'main_center') {
              particlesToUse = mainParticles; ratioStart = 0.33; ratioEnd = 0.66;
            } else if (key === 'main_right') {
              particlesToUse = mainParticles; ratioStart = 0.66; ratioEnd = 1.0;
            } else if (key === 'vertical') {
              particlesToUse = verticalParticles;
            } else if (key === 'forward') {
              particlesToUse = forwardParticles;
            }

            particlesToUse.forEach((p, idx) => {
              // animate index step
              p.t += p.speed;
              if (p.t > 1) p.t = 0;

              let localT = p.t;
              if (particlesToUse === mainParticles) {
                localT = ratioStart + p.t * (ratioEnd - ratioStart);
              }

              const px = p1.x + (p2.x - p1.x) * p.t;
              const py = p1.y + (p2.y - p1.y) * p.t + Math.sin(localT * Math.PI * 4 + idx) * (radius * 0.22);
              const pz = p1.z + (p2.z - p1.z) * p.t + Math.cos(localT * Math.PI * 4 + idx) * (radius * 0.22);

              const pPt = project(px, py, pz);
              
              ctx.fillStyle = activeMaterial === 'steel' ? '#38bdf8' : '#fb923c';
              ctx.beginPath();
              ctx.arc(pPt.x, pPt.y, p.size * pPt.scale * 1.1, 0, Math.PI * 2);
              ctx.fill();
            });
          }

        } else if (item.type === 'flange') {
          const { pos, radius, isVertical } = item.data;
          drawCADFlange(pos, radius, isVertical);
        } else if (item.type === 'gauge_stem') {
          const { p1, p2, radius } = item.data;
          drawCADPipeSegment(p1, p2, radius, 'steel');
        } else if (item.type === 'valve_stem') {
          const { p1, p2, radius } = item.data;
          drawCADPipeSegment(p1, p2, radius, 'steel');
        } else if (item.type === 'gauge') {
          const { pos } = item.data;
          drawCADGauge(pos);
        } else if (item.type === 'valve') {
          const { pos } = item.data;
          drawCADValve(pos);
        }
      });

      // 5. Draw clean CAD labels and technical details at the margins of the canvas
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.font = '7px Courier New, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('MODEL: CASPIAN_PIPELINE_SYS_3D', 15, 20);
      ctx.fillText(`SCALE: 1:15 | UNITS: MM`, 15, 30);
      ctx.fillText(`ROT_X: ${(rotX * 180 / Math.PI).toFixed(0)}° | ROT_Y: ${(rotY * 180 / Math.PI).toFixed(0)}°`, 15, 40);

      // Top Dimension line (CAD drawing metadata offset line)
      const pTop1 = project(-140, -95, 0);
      const pTop2 = project(140, -95, 0);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(pTop1.x, pTop1.y);
      ctx.lineTo(pTop2.x, pTop2.y);
      ctx.stroke();

      // Top Extension lines
      const pExtL1 = project(-140, 0, 0);
      const pExtL2 = project(-140, -100, 0);
      const pExtR1 = project(140, 0, 0);
      const pExtR2 = project(140, -100, 0);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(pExtL1.x, pExtL1.y);
      ctx.lineTo(pExtL2.x, pExtL2.y);
      ctx.moveTo(pExtR1.x, pExtR1.y);
      ctx.lineTo(pExtR2.x, pExtR2.y);
      ctx.stroke();

      // Terminal tick marks on Top Dimension
      const drawCADTick = (pt: any) => {
        ctx.beginPath();
        ctx.moveTo(pt.x - 3, pt.y + 3);
        ctx.lineTo(pt.x + 3, pt.y - 3);
        ctx.stroke();
      };
      drawCADTick(pTop1);
      drawCADTick(pTop2);

      // Measurement text (offset so there is NO overlap with the 3D pipe models)
      const midTopX = (pTop1.x + pTop2.x) / 2;
      const midTopY = (pTop1.y + pTop2.y) / 2 - 5;
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 8px Courier New, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`L = 2800 mm`, midTopX, midTopY);

      // Subtle interactive rotation indicator
      if (isHoveredRef.current) {
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.15)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.arc(mousePosRef.current.x, mousePosRef.current.y, 16, 0, Math.PI * 2);
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [activeMaterial, activeTab]);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => { setIsHovered(true); isHoveredRef.current = true; }}
      onMouseLeave={() => { setIsHovered(false); isHoveredRef.current = false; }}
      className="relative w-full h-[320px] xs:h-[350px] sm:h-[400px] md:h-[430px] lg:h-[480px] bg-[#031424]/40 rounded-2xl border border-slate-800/85 shadow-2xl overflow-hidden group select-none flex flex-col justify-between"
    >
      <div className="relative flex-1 w-full h-full">
        {/* The pristine interactive 3D engineering pipeline canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
      </div>
    </div>
  );
}

