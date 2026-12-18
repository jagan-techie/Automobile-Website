import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Rotate3D,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Box,
  Play,
  Pause,
} from 'lucide-react';
import { BoleroPickupModel, EicherTruckModel, HeavyLorryModel } from './VehicleModels';
import { GltfVehicleModel } from './GltfVehicleModel';
import { SHOWCASE_VEHICLES, VehicleHeroKey, HotspotDefinition } from './vehicleMeta';
import { Product } from '../../types';
import { apiRequest } from '../../lib/api';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function Live3DStage({
  activeVehicleIdx,
  activePart,
  setHoveredPart,
  onSelectPart,
  showHotspots,
  autoRotate,
  isMobile,
  glbUrl,
}: {
  activeVehicleIdx: number;
  activePart: string | null;
  setHoveredPart: (k: string | null) => void;
  onSelectPart: (k: string) => void;
  showHotspots: boolean;
  autoRotate: boolean;
  isMobile: boolean;
  glbUrl: string | null;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const current = SHOWCASE_VEHICLES[activeVehicleIdx];

  useFrame((_state, delta) => {
    const safeDelta = Math.min(delta, 0.05);
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += safeDelta * 0.28;
    }
  });

  const renderHotspots = (list: HotspotDefinition[]) => {
    if (!showHotspots) return null;
    const pins = isMobile ? list.slice(0, 5) : list;
    return pins.map((hs) => {
      const isActive = activePart === hs.key;
      return (
        <Html key={hs.key} position={hs.position} center distanceFactor={isMobile ? 12 : 11} zIndexRange={[10, 0]}>
          <button
            type="button"
            onMouseEnter={() => {
              if (!isMobile) setHoveredPart(hs.key);
            }}
            onMouseLeave={() => {
              if (!isMobile) setHoveredPart(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPart(hs.key);
            }}
            aria-label={`Inspect ${hs.label}`}
            className={`group relative flex items-center justify-center rounded-full border touch-manipulation transition-transform ${
              isMobile ? 'h-8 w-8' : 'h-6 w-6'
            } ${
              isActive
                ? 'scale-125 border-white bg-[#D8B153] shadow-glow-lg'
                : 'border-[#D8B153]/85 bg-[#0A1224]/85 hover:scale-110 hover:bg-[#D8B153]'
            }`}
          >
            {!isMobile && <span className="hotspot-ring absolute inset-0 rounded-full border border-[#D8B153]" />}
            <span className={`rounded-full bg-white ${isMobile ? 'h-2.5 w-2.5' : 'h-2 w-2'}`} />
            {!isMobile && (
              <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded border border-white/15 bg-[#0B1426]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white shadow-lg group-hover:block">
                {hs.label}
              </span>
            )}
          </button>
        </Html>
      );
    });
  };

  return (
    <>
      <ambientLight intensity={isMobile ? 0.65 : 0.45} />
      <directionalLight
        position={[8, 12, 8]}
        intensity={2.4}
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        color="#FFF5EB"
      />
      <directionalLight position={[-10, 6, -6]} intensity={1.55} color="#ECCA6E" />
      {!isMobile && <pointLight position={[0, 4.5, 4]} intensity={1.2} color="#CFD8EA" />}

      <Environment resolution={isMobile ? 64 : 256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[14, 4, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2.0} position={[-8, 3, 2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} color="#ECCA6E" />
        {!isMobile && (
          <Lightformer form="ring" intensity={1.2} position={[8, 4, -4]} rotation={[0, -Math.PI / 2, 0]} scale={6} color="#9BB2D6" />
        )}
      </Environment>

      {/* Subtle translucent floor grid lets studio background shine through */}
      <gridHelper args={[32, 32, '#D8B15333', '#ffffff12']} position={[0, 0.004, 0]} />

      <group ref={groupRef} rotation={[0, -0.52, 0]}>
        {glbUrl ? (
          <Suspense fallback={null}>
            <GltfVehicleModel
              url={glbUrl}
              targetSize={activeVehicleIdx === 2 ? 6.4 : activeVehicleIdx === 1 ? 5.8 : 5.0}
              lowDetail={isMobile}
            />
          </Suspense>
        ) : (
          <>
            {activeVehicleIdx === 0 && (
              <BoleroPickupModel
                lowDetail={isMobile}
                activePart={activePart}
                onHover={setHoveredPart}
                onSelect={onSelectPart}
              />
            )}
            {activeVehicleIdx === 1 && (
              <EicherTruckModel
                lowDetail={isMobile}
                activePart={activePart}
                onHover={setHoveredPart}
                onSelect={onSelectPart}
              />
            )}
            {activeVehicleIdx === 2 && (
              <HeavyLorryModel
                lowDetail={isMobile}
                activePart={activePart}
                onHover={setHoveredPart}
                onSelect={onSelectPart}
              />
            )}
          </>
        )}
        {renderHotspots(current.hotspots)}
      </group>

      {isMobile ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <circleGeometry args={[3.4, 24]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.4} />
        </mesh>
      ) : (
        <ContactShadows frames={1} position={[0, 0.01, 0]} opacity={0.62} scale={16} blur={2.4} far={5} />
      )}

      {/* Full smooth 360° drag/touch orbit for ALL vehicles */}
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={0.65}
        maxPolarAngle={1.52}
        target={[0, 1.05, 0]}
      />
    </>
  );
}

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export function Hero3DShowcase() {
  const navigate = useNavigate();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const lastWidthRef = useRef(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const touchStartX = useRef<number | null>(null);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  // Start in 360° studio-backed interactive mode OR toggle smoothly between studio image & live 360° 3D!
  const [viewMode, setViewMode] = useState<'studio' | 'live3d'>('studio');
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hotspotData, setHotspotData] = useState<Record<VehicleHeroKey, Record<string, Product>>>({
    bolero: {},
    eicher: {},
    lorry: {},
  });
  const [glbAvailable, setGlbAvailable] = useState<Record<VehicleHeroKey, boolean>>({
    bolero: false,
    eicher: false,
    lorry: false,
  });
  const [webglReady] = useState(() => (typeof window !== 'undefined' ? checkWebGLSupport() : true));

  // Automatically detect photorealistic .glb 3D models placed in client/public/models/
  useEffect(() => {
    let active = true;
    const keys: VehicleHeroKey[] = ['bolero', 'eicher', 'lorry'];
    Promise.all(
      keys.map((k) =>
        fetch(`/models/${k}.glb`, { method: 'HEAD' })
          .then((res) => {
            const ct = res.headers.get('content-type') || '';
            const ok = res.ok && !ct.includes('text/html');
            return [k, ok] as const;
          })
          .catch(() => [k, false] as const)
      )
    ).then((results) => {
      if (!active) return;
      const next = { bolero: false, eicher: false, lorry: false };
      for (const [k, ok] of results) next[k] = ok;
      setGlbAvailable(next);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      if (w === lastWidthRef.current) return;
      lastWidthRef.current = w;
      setIsMobile(w < 768);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Preload all 3 photorealistic vehicle renders for instant background switching
  useEffect(() => {
    SHOWCASE_VEHICLES.forEach((v) => {
      const img = new Image();
      img.src = v.image;
    });
  }, []);

  // Fetch DB products mapped to each vehicle's hotspots
  useEffect(() => {
    let mounted = true;
    const keys: VehicleHeroKey[] = ['bolero', 'eicher', 'lorry'];
    Promise.all(
      keys.map((k) =>
        apiRequest<{ success: boolean; hotspots: Record<string, Product> }>(`/vehicles/${k}/hotspots`)
          .then((res) => [k, res.hotspots || {}] as const)
          .catch(() => [k, {}] as const)
      )
    ).then((entries) => {
      if (!mounted) return;
      const map = { bolero: {}, eicher: {}, lorry: {} } as Record<VehicleHeroKey, Record<string, Product>>;
      for (const [k, data] of entries) map[k] = data;
      setHotspotData(map);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // GSAP ScrollTrigger horizontal storytelling on desktop
  useEffect(() => {
    if (isMobile || !wrapperRef.current || viewMode === 'live3d') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: '+=2000',
        pin: true,
        scrub: 0.65,
        onUpdate: (self) => {
          const idx = Math.min(2, Math.max(0, Math.round(self.progress * 2)));
          setActiveIdx((prev) => (prev !== idx ? idx : prev));
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [isMobile, viewMode]);

  const jumpToVehicle = (idx: number) => {
    setActiveIdx(idx);
    setHoveredPart(null);
  };

  const openComponent = (key: string) => {
    const vehicle = SHOWCASE_VEHICLES[activeIdx];
    const prod = hotspotData[vehicle.key]?.[key];
    if (prod) {
      navigate(`/products/${prod.slug}`);
      return;
    }
    const hs = vehicle.hotspots.find((h) => h.key === key);
    if (hs) {
      navigate(
        `/catalog?category=${encodeURIComponent(hs.categorySlug)}&vehicle=${encodeURIComponent(vehicle.vehicleSlug)}`
      );
    }
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || viewMode !== 'studio') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 5.5 });
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (viewMode === 'live3d') return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (viewMode === 'live3d' || touchStartX.current == null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) {
      jumpToVehicle(dx < 0 ? (activeIdx + 1) % 3 : (activeIdx + 2) % 3);
    }
  };

  const currentVehicle = SHOWCASE_VEHICLES[activeIdx];

  // Atmospheric Photorealistic Vehicle Background (ALWAYS visible behind both Studio & 360° Live 3D modes!)
  const renderBackgroundImage = (subtle: boolean) => (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#060B16]">
      {SHOWCASE_VEHICLES.map((v, idx) => (
        <img
          key={v.key}
          src={v.image}
          alt=""
          aria-hidden="true"
          decoding="async"
          loading={idx === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
            idx === activeIdx
              ? subtle
                ? 'scale-105 opacity-28 blur-[2px]'
                : 'scale-100 opacity-100'
              : 'scale-105 opacity-0'
          }`}
        />
      ))}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_62%_48%,rgba(216,177,83,0.18),rgba(22,42,84,0.22)_42%,transparent_70%)]" />
      {subtle && <div className="pointer-events-none absolute inset-0 bg-[#060B16]/55" />}
    </div>
  );

  // Foreground Studio Showcase with interactive hotspots & parallax 3D tilt
  const renderStudioStage = (compactMobile: boolean) => (
    <div
      className="relative h-full w-full overflow-hidden"
      style={compactMobile ? undefined : { perspective: '1400px' }}
      onMouseMove={handleStageMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div
        className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{ transform: `translate3d(-${activeIdx * 100}%, 0, 0)` }}
      >
        {SHOWCASE_VEHICLES.map((v, idx) => (
          <div key={v.key} className="relative flex h-full w-full shrink-0 items-center justify-center">
            <div
              className="relative aspect-[16/9] w-full max-w-[1160px] transition-transform duration-300 ease-out will-change-transform"
              style={
                !compactMobile && idx === activeIdx
                  ? { transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(12px)` }
                  : undefined
              }
            >
              <img
                src={v.image}
                alt={`${v.name} — Royal Manoj Agencies 3D studio render`}
                decoding="async"
                loading={idx === 0 ? 'eager' : 'lazy'}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                draggable={false}
                className="h-full w-full select-none object-contain"
              />

              {showHotspots && idx === activeIdx && (
                <div className="absolute inset-0">
                  {(compactMobile ? v.hotspots.slice(0, 5) : v.hotspots).map((hs) => {
                    const isActive = hoveredPart === hs.key;
                    return (
                      <button
                        key={hs.key}
                        type="button"
                        onMouseEnter={() => {
                          if (!compactMobile) setHoveredPart(hs.key);
                        }}
                        onMouseLeave={() => {
                          if (!compactMobile) setHoveredPart(null);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          openComponent(hs.key);
                        }}
                        style={{ left: `${hs.xPct}%`, top: `${hs.yPct}%` }}
                        aria-label={`Inspect ${hs.label}`}
                        className={`group absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border touch-manipulation transition-all ${
                          compactMobile ? 'h-8 w-8' : 'h-7 w-7'
                        } ${
                          isActive
                            ? 'z-20 scale-125 border-white bg-[#D8B153] shadow-glow-lg'
                            : 'z-10 border-[#D8B153] bg-[#060B16]/80 hover:scale-110 hover:bg-[#D8B153]'
                        }`}
                      >
                        <span className="hotspot-ring absolute inset-0 rounded-full border border-[#D8B153]" />
                        <span className="h-2 w-2 rounded-full bg-white" />
                        {!compactMobile && (
                          <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-white/15 bg-[#0B1426]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-xl group-hover:block">
                            {hs.label}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Live 360° Interactive Three.js Stage layered transparently over the photorealistic studio vehicle backdrop!
  const renderLive3DCanvas = () =>
    webglReady && !contextLost ? (
      <div className="relative h-full w-full">
        {renderBackgroundImage(true)}
        <CanvasErrorBoundary fallback={renderStudioStage(isMobile)}>
          <Canvas
            shadows={!isMobile}
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            camera={{ position: [0, isMobile ? 2.35 : 2.55, isMobile ? 9.2 : 7.8], fov: isMobile ? 42 : 36 }}
            gl={{
              antialias: !isMobile,
              alpha: true,
              powerPreference: isMobile ? 'default' : 'high-performance',
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
              gl.domElement.addEventListener('webglcontextrestored', () => setContextLost(false));
            }}
          >
            <Suspense fallback={null}>
              <Live3DStage
                activeVehicleIdx={activeIdx}
                activePart={hoveredPart}
                setHoveredPart={setHoveredPart}
                onSelectPart={openComponent}
                showHotspots={showHotspots}
                autoRotate={autoRotate}
                isMobile={isMobile}
                glbUrl={glbAvailable[currentVehicle.key] ? `/models/${currentVehicle.key}.glb` : null}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      </div>
    ) : (
      renderStudioStage(isMobile)
    );

  // ---------------- MOBILE ZERO-OVERLAP LAYOUT ----------------
  if (isMobile) {
    return (
      <section
        className="relative flex w-full flex-col bg-[#060B16] pb-10 pt-[68px]"
        aria-label="Royal Manoj Agencies — 360° Vehicle Showroom"
      >
        <div
          className={`relative aspect-[16/10] w-full overflow-hidden bg-[#060B16] ${
            viewMode === 'live3d' ? 'touch-none' : 'touch-pan-y'
          }`}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {viewMode === 'studio' ? renderStudioStage(true) : renderLive3DCanvas()}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#060B16] to-transparent" />

          {/* Mobile 360° & Controls */}
          <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
            {viewMode === 'live3d' && (
              <button
                type="button"
                onClick={() => setAutoRotate((a) => !a)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#0B1426]/85 text-[#ECCA6E] touch-manipulation"
                aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
              >
                {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'studio' ? 'live3d' : 'studio'))}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider touch-manipulation ${
                viewMode === 'live3d'
                  ? 'border-[#D8B153] bg-[#D8B153] font-semibold text-[#060B16] shadow-glow'
                  : 'border-[#D8B153]/50 bg-[#0B1426]/85 text-white'
              }`}
            >
              {viewMode === 'studio' ? <Box className="h-3.5 w-3.5 text-[#D8B153]" /> : <Sparkles className="h-3.5 w-3.5" />}
              {viewMode === 'studio' ? '360° View' : 'Studio View'}
            </button>
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#0B1426]/85 text-[#CCD5E3] touch-manipulation"
              aria-label="Toggle hotspot pins"
            >
              <Crosshair className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-[#060B16]/75 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-[#CCD5E3]">
            {viewMode === 'live3d' ? 'Drag to rotate 360°' : 'Swipe or tap 360° View'}
          </div>
        </div>

        <div className="flex flex-col gap-4 px-4 pt-2">
          {/* All 3 Vehicles Switcher */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => jumpToVehicle((activeIdx + 2) % 3)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0E172B] text-white touch-manipulation"
              aria-label="Previous vehicle"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#0E172B] p-1">
              {SHOWCASE_VEHICLES.map((v, i) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => jumpToVehicle(i)}
                  className={`flex-1 rounded-lg px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider touch-manipulation transition-colors ${
                    activeIdx === i ? 'bg-[#D8B153] font-semibold text-[#060B16]' : 'text-[#96A5BD]'
                  }`}
                >
                  {v.key === 'bolero' ? 'Bolero' : v.key === 'eicher' ? 'Eicher' : 'Lorry'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => jumpToVehicle((activeIdx + 1) % 3)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0E172B] text-white touch-manipulation"
              aria-label="Next vehicle"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2.5 text-[11px] font-medium text-[#96A5BD]">
              <span className="font-mono font-semibold text-[#ECCA6E]">
                {currentVehicle.indexLabel} / 03
              </span>
              <span className="h-px w-5 bg-white/20" />
              <span>{currentVehicle.category}</span>
            </div>
            <h1 className="mt-2 font-display text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              {currentVehicle.name.split(' ').slice(0, 2).join(' ')}
              {currentVehicle.name.split(' ').length > 2 && (
                <span className="block font-medium text-[#BCC8DA]">
                  {currentVehicle.name.split(' ').slice(2).join(' ')}
                </span>
              )}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#96A5BD]">
              {currentVehicle.description}
            </p>
            <Link
              to={`/catalog?vehicle=${encodeURIComponent(currentVehicle.vehicleSlug)}`}
              className="btn-primary mt-3.5 w-full py-3"
            >
              Explore Spare Parts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6C7D99]">
              Quick Component Links
            </div>
            <div className="mobile-scroll-x flex items-center gap-1.5 pb-1">
              {currentVehicle.hotspots.map((hs) => (
                <button
                  key={hs.key}
                  type="button"
                  onClick={() => openComponent(hs.key)}
                  className="shrink-0 rounded-full border border-white/10 bg-[#0E172B] px-3 py-2 text-[11px] font-semibold text-[#CCD5E3] touch-manipulation hover:border-[#D8B153] hover:text-white"
                >
                  {hs.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------------- DESKTOP FULL-SCREEN CINEMATIC SHOWROOM ----------------
  return (
    <section
      ref={wrapperRef}
      className="relative h-[100dvh] min-h-[680px] w-full overflow-hidden bg-[#060B16]"
      aria-label="Royal Manoj Agencies — Interactive 360° Showroom"
    >
      {/* Visual Stage: Full spacious framing with atmospheric background image in both modes */}
      <div
        className={`absolute inset-0 flex items-center justify-center ${
          viewMode === 'studio' ? 'lg:pl-52' : ''
        } ${viewMode === 'live3d' ? 'touch-none cursor-grab active:cursor-grabbing' : 'touch-pan-y'}`}
      >
        {viewMode === 'studio' ? renderStudioStage(false) : renderLive3DCanvas()}
      </div>

      {/* Refined velvet-navy editorial scrim so typography stays razor-sharp against studio renders */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#060B16_0%,rgba(6,11,22,0.92)_31%,rgba(10,18,36,0.38)_58%,rgba(6,11,22,0.48)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#060B16] via-[#060B16]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#060B16]/90 to-transparent" />

      <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1360px] flex-col justify-between px-6 pb-8 pt-24 lg:px-10">
        <div className="flex flex-1 flex-col justify-center lg:max-w-[440px]">
          {/* Clean Architectural Index Line — no redundant duplicate logo box */}
          <div className="flex items-center gap-3 text-[12px] font-medium text-[#96A5BD]">
            <span className="font-mono font-semibold tracking-wider text-[#ECCA6E]">
              {currentVehicle.indexLabel} / 03
            </span>
            <span className="h-px w-8 bg-slate-400/35" />
            <span>{currentVehicle.category}</span>
          </div>

          {/* Two-tone Editorial Automotive Headline */}
          <h1 className="mt-4 font-display text-[3.1rem] font-bold leading-[1.03] tracking-[-0.035em] text-white lg:text-[3.5rem]">
            {currentVehicle.name.split(' ').slice(0, 2).join(' ')}
            {currentVehicle.name.split(' ').length > 2 && (
              <span className="block font-semibold text-[#B0BED2]">
                {currentVehicle.name.split(' ').slice(2).join(' ')}
              </span>
            )}
          </h1>

          <p className="mt-4 max-w-[380px] text-[14px] leading-[1.68] text-[#96A5BD]">
            {currentVehicle.description}
          </p>

          {/* Unified Baseline CTA Group (consistent Title Case) */}
          <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-2.5">
            <Link
              to={`/catalog?vehicle=${encodeURIComponent(currentVehicle.vehicleSlug)}`}
              className="btn-primary h-[42px] px-5"
            >
              Explore Spare Parts
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'studio' ? 'live3d' : 'studio'))}
              className={`btn-secondary h-[42px] px-4 text-[13px] font-medium ${
                viewMode === 'live3d'
                  ? 'border-[#D8B153]/60 bg-[#D8B153]/15 text-white'
                  : ''
              }`}
            >
              <Rotate3D className="h-4 w-4 text-[#ECCA6E]" />
              {viewMode === 'studio' ? '360° View' : 'Studio View'}
            </button>
            {viewMode === 'live3d' && (
              <button
                type="button"
                onClick={() => setAutoRotate((a) => !a)}
                className="btn-secondary h-[42px] w-[42px] p-0"
                title={autoRotate ? 'Pause auto-rotate' : 'Auto-rotate 360°'}
                aria-label={autoRotate ? 'Pause auto-rotate' : 'Auto-rotate 360°'}
              >
                {autoRotate ? (
                  <Pause className="h-4 w-4 text-[#ECCA6E]" />
                ) : (
                  <Play className="h-4 w-4 text-[#ECCA6E]" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              className={`btn-secondary h-[42px] w-[42px] p-0 ${
                showHotspots ? 'text-[#CCD5E3]' : 'text-[#6C7D99]'
              }`}
              title={showHotspots ? 'Hide component pins' : 'Show component pins'}
              aria-label={showHotspots ? 'Hide component pins' : 'Show component pins'}
            >
              <Crosshair className="h-4 w-4" />
            </button>
          </div>

          {viewMode === 'live3d' && (
            <p className="mt-3 text-[11px] font-medium text-[#ECCA6E]/90">
              Drag anywhere on screen to rotate 360°
            </p>
          )}

          {/* Clean Architectural Specs Row — zero cramped wrapping */}
          <div className="mt-9 flex flex-wrap items-start gap-x-8 gap-y-3 border-t border-white/[0.08] pt-5">
            {currentVehicle.specs.map((s) => (
              <div key={s.label} className="min-w-0">
                <div className="text-[11px] font-medium text-[#6C7D99]">{s.label}</div>
                <div className="mt-1 whitespace-nowrap text-[13px] font-semibold text-[#E5EBF5]">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Switcher & Hotspot Strip */}
        <div className="pointer-events-auto flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToVehicle((activeIdx + 2) % 3)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#0E172B]/85 text-white hover:border-[#D8B153]/50"
              aria-label="Previous vehicle"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0E172B]/85 p-1 backdrop-blur-md">
              {SHOWCASE_VEHICLES.map((v, i) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => jumpToVehicle(i)}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all ${
                    activeIdx === i
                      ? 'bg-[#D8B153] font-semibold text-[#060B16] shadow-glow'
                      : 'text-[#96A5BD] hover:text-white'
                  }`}
                >
                  <span className="font-mono">{v.indexLabel}</span>
                  <span className="ml-1.5">
                    {v.key === 'bolero' ? 'Bolero' : v.key === 'eicher' ? 'Eicher' : 'Lorry'}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => jumpToVehicle((activeIdx + 1) % 3)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#0E172B]/85 text-white hover:border-[#D8B153]/50"
              aria-label="Next vehicle"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mobile-scroll-x flex items-center gap-1.5 pb-1">
            {currentVehicle.hotspots.map((hs) => {
              const isActive = hoveredPart === hs.key;
              return (
                <button
                  key={hs.key}
                  type="button"
                  onMouseEnter={() => setHoveredPart(hs.key)}
                  onMouseLeave={() => setHoveredPart(null)}
                  onClick={() => openComponent(hs.key)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'border-[#D8B153] bg-[#D8B153]/20 text-white'
                      : 'border-white/10 bg-[#0E172B]/80 text-[#96A5BD] hover:border-white/30 hover:text-white'
                  }`}
                >
                  {hs.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
