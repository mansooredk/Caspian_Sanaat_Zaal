import React, { useState, useEffect } from 'react';

interface EngineeringInfrastructureVisualProps {
  lang: 'fa' | 'en';
}

export default function EngineeringInfrastructureVisual({ lang }: EngineeringInfrastructureVisualProps) {
  const [pulseOffset, setPulseOffset] = useState(0);
  const [pressureStats, setPressureStats] = useState({ flow: 450, load: 82.5, temp: 48 });
  const [activeSegment, setActiveSegment] = useState(0);

  // Animate fluid flow movement
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseOffset((prev) => (prev + 1) % 100);
    }, 40);
    return () => clearInterval(interval);
  }, []);

  // Update mock sensor telemetry dynamically
  useEffect(() => {
    const interval = setInterval(() => {
      setPressureStats((prev) => ({
        flow: Math.round(448 + Math.random() * 5),
        load: parseFloat((82.2 + Math.random() * 0.6).toFixed(1)),
        temp: Math.round(47 + Math.random() * 3),
      }));
      setActiveSegment((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div id="infrastructure-visual-root" className="w-full h-full relative bg-slate-950 font-mono overflow-hidden select-none flex flex-col justify-between border border-slate-800 rounded-lg">
      
      {/* 1. Header Spec HUD Bar */}
      <div id="infra-hud-hdr" className="bg-slate-900 px-3.5 py-2 border-b border-slate-800 flex justify-between items-center text-[9px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
          <span className="font-bold tracking-wider text-slate-300">CAD_PIPING_NETWORK_SIM_V4.8</span>
        </div>
        <div className="text-right text-blue-400 font-bold uppercase">
          {lang === 'fa' ? 'شبیه‌ساز جریان هیدرولیکی فعال' : 'FLUID SYSTEM ACTIVE'}
        </div>
      </div>

      {/* 2. Primary Interactive SVG Canvas representing Pipeline Networks */}
      <div id="infra-canvas-container" className="flex-1 relative flex items-center justify-center p-4 bg-slate-950 min-h-[220px]">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:16px_16px] opacity-15"></div>
        
        {/* Accent concentric circles (Blueprint radar style) */}
        <svg className="absolute w-5/6 h-5/6 opacity-40 pointer-events-none" viewBox="0 0 400 400">
          <circle cx="200" cy="200" r="160" stroke="#f97316" strokeWidth="1" strokeDasharray="3 9" fill="none" className="animate-spin" style={{ animationDuration: '60s' }} />
          <circle cx="200" cy="200" r="100" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="10 5" fill="none" className="animate-spin" style={{ animationDuration: '35s', animationDirection: 'reverse' }} />
          <circle cx="200" cy="200" r="40" stroke="#334155" strokeWidth="1" fill="none" />
          
          {/* Angle tickers */}
          <line x1="200" y1="20" x2="200" y2="35" stroke="#f97316" strokeWidth="1.5" />
          <line x1="200" y1="365" x2="200" y2="380" stroke="#f97316" strokeWidth="1.5" />
          <line x1="20" y1="200" x2="35" y2="200" stroke="#f97316" strokeWidth="1.5" />
          <line x1="365" y1="200" x2="380" y2="200" stroke="#f97316" strokeWidth="1.5" />
        </svg>

        {/* The Pipeline Network Vector Map */}
        <svg className="relative w-full h-full z-10" viewBox="0 0 500 360" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Main pipe paths (Thick, with blueprint style borders) */}
          
          {/* Tube Segment A (Left-to-Right Top) */}
          <path d="M 30,80 L 150,80 L 150,220 L 320,220 L 320,120 L 470,120" stroke="#1e293b" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 30,80 L 150,80 L 150,220 L 320,220 L 320,120 L 470,120" stroke="#0284c7" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" className="opacity-80" />
          
          {/* Tube Segment B (Bottom crossover) */}
          <path d="M 80,280 L 240,280 L 240,150 L 420,150 L 420,300" stroke="#1e293b" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 80,280 L 240,280 L 240,150 L 420,150 L 420,300" stroke="#ea580c" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" className="opacity-80" />

          {/* Animated active fluid dashes along Tube Segment A */}
          <path 
            d="M 30,80 L 150,80 L 150,220 L 320,220 L 320,120 L 470,120" 
            stroke="#e0f2fe" 
            strokeWidth="4" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            strokeDasharray="25 65" 
            strokeDashoffset={-pulseOffset * 1.5}
            className="opacity-95"
          />

          {/* Animated active agricultural water flow dashes along Tube Segment B */}
          <path 
            d="M 80,280 L 240,280 L 240,150 L 420,150 L 420,300" 
            stroke="#ffedd5" 
            strokeWidth="4" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            strokeDasharray="20 50" 
            strokeDashoffset={pulseOffset * 1.8}
            className="opacity-95"
          />

          {/* Glowing Junction dots and sensors */}
          <g className="filter drop-shadow-[0_0_8px_rgba(234,88,12,0.8)]">
            <circle cx="150" cy="80" r="7" fill="#ff781f" />
            <circle cx="150" cy="80" r="3" fill="#ffffff" />
            <animateTransform attributeName="opacity" values="0.6;1;0.6" dur="3s" repeatCount="indefinite" />
          </g>

          <g className="filter drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]">
            <circle cx="320" cy="220" r="7" fill="#38bdf8" />
            <circle cx="320" cy="220" r="3" fill="#ffffff" />
            <animateTransform attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
          </g>

          <g className="filter drop-shadow-[0_0_8px_rgba(234,88,12,0.8)]">
            <circle cx="240" cy="150" r="7" fill="#f97316" />
            <circle cx="240" cy="150" r="3" fill="#ffffff" />
            <animateTransform attributeName="opacity" values="0.4;1;0.4" dur="2.5s" repeatCount="indefinite" />
          </g>

          <g className="filter drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]">
            <circle cx="420" cy="150" r="7" fill="#10b981" />
            <circle cx="420" cy="150" r="3" fill="#ffffff" />
          </g>

          {/* Decorative Dimensions Text Tags */}
          <text x="35" y="65" fill="#38bdf8" className="text-[9px] font-bold">DN_500_CL600</text>
          <text x="330" y="240" fill="#f97316" className="text-[9px] font-bold">1200mm OD x 28mm</text>
          <text x="180" y="300" fill="#475569" className="text-[8px]">SCH_80_PIPE_LINE_B</text>

          {/* Flow vector arrows */}
          <path d="M 45,80 L 53,76 L 53,84 Z" fill="#ffffff" />
          <path d="M 405,150 L 413,146 L 413,154 Z" fill="#ffffff" />
        </svg>

        {/* Small Overlay Technical Readings Cards */}
        <div className="absolute top-2.5 left-2.5 bg-slate-900/90 text-[8px] text-slate-350 select-none p-1.5 border border-slate-850 rounded uppercase space-y-0.5">
          <div className="text-blue-500 font-bold">SEC_01 COLD_MELT</div>
          <div>INLET: 120.4 Bar</div>
          <div>OUTLET: 119.8 Bar</div>
          <div>STATUS: <span className="text-emerald-500 font-bold">SYS_NOMINAL</span></div>
        </div>

        <div className="absolute bottom-2.5 right-2.5 bg-slate-900/90 text-[8px] text-slate-350 select-none p-1.5 border border-slate-850 rounded uppercase space-y-0.5 text-right">
          <div className="text-sky-400 font-bold">SEC_02 FLOW GATE</div>
          <div>VELOCITY: {(pressureStats.flow / 100).toFixed(2)} m/s</div>
          <div>VOLUME: {pressureStats.flow} m³/h</div>
          <div>TEMP: {pressureStats.temp}°C</div>
        </div>
      </div>

      {/* 3. Realtime Ticker Footer */}
      <div id="infra-bottom-ticker" className="bg-slate-950 border-t border-slate-800 p-2 text-[9px] text-slate-500 flex justify-between items-center bg-slate-900">
        <div className="flex gap-4">
          <div>FLOW_A_MASS: <span className="text-slate-350 font-bold font-mono">1.48 T/m</span></div>
          <div className="hidden sm:block">SYSTEM_STEADY_COEF: <span className="text-emerald-500 font-bold">0.9997</span></div>
        </div>
        <div className="font-mono text-slate-400 font-bold">
          LATENCY: 12ms | ZONE: QAZVIN_CORE
        </div>
      </div>

    </div>
  );
}
