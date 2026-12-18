import { useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface PartProps {
  partKey: string;
  activePart: string | null;
  onHover: (key: string | null) => void;
  onSelect: (key: string) => void;
}

const ACCENT_HIGHLIGHT = new THREE.Color('#F49B5A');
const BLACK = new THREE.Color('#000000');

function useHighlightEmissive(partKey: string, activePart: string | null) {
  const isActive = activePart === partKey;
  return {
    emissive: isActive ? ACCENT_HIGHLIGHT : BLACK,
    emissiveIntensity: isActive ? 0.55 : 0,
  };
}

function makeInteraction(props: PartProps) {
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      props.onHover(props.partKey);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'auto';
      props.onHover(null);
    },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      props.onSelect(props.partKey);
    },
  };
}

/** High-detail commercial truck wheel with tread ring, alloy/steel rim, lug bolts & brake drum */
function CommercialWheel({
  position,
  radius = 0.44,
  width = 0.28,
  dual = false,
  lowDetail = false,
  partKey,
  activePart,
  onHover,
  onSelect,
}: {
  position: [number, number, number];
  radius?: number;
  width?: number;
  dual?: boolean;
  lowDetail?: boolean;
  partKey: string;
  activePart: string | null;
  onHover: (k: string | null) => void;
  onSelect: (k: string) => void;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const hl = useHighlightEmissive(partKey, activePart);
  const inter = makeInteraction({ partKey, activePart, onHover, onSelect });
  const cylSeg = lowDetail ? 16 : 26;
  const ringSeg = lowDetail ? 16 : 24;
  const hubSeg = lowDetail ? 10 : 12;

  useFrame((_state, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z -= delta * 0.22;
    }
  });

  const offsets = dual ? [-width * 0.55, width * 0.55] : [0];
  const sideSign = position[2] >= 0 ? 1 : -1;

  return (
    <group position={position} {...inter}>
      <group ref={wheelRef}>
        {offsets.map((off, idx) => (
          <group key={idx} position={[0, 0, off * sideSign]}>
            {/* Rubber tyre body */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow={!lowDetail} receiveShadow={!lowDetail}>
              <cylinderGeometry args={[radius, radius, width * 0.92, cylSeg]} />
              <meshStandardMaterial
                color="#17191e"
                roughness={0.86}
                metalness={0.08}
                emissive={hl.emissive}
                emissiveIntensity={hl.emissiveIntensity * 0.45}
              />
            </mesh>
            {/* Tyre shoulder rings */}
            {!lowDetail && (
              <mesh rotation={[0, 0, 0]} position={[0, 0, sideSign * width * 0.42]}>
                <torusGeometry args={[radius * 0.88, radius * 0.08, 10, ringSeg]} />
                <meshStandardMaterial color="#121418" roughness={0.9} metalness={0.05} />
              </mesh>
            )}
            {/* Steel/Alloy Rim */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow={!lowDetail}>
              <cylinderGeometry args={[radius * 0.56, radius * 0.56, width * 0.96, cylSeg - 4]} />
              <meshStandardMaterial
                color="#9EA6B2"
                metalness={0.88}
                roughness={0.28}
                emissive={hl.emissive}
                emissiveIntensity={hl.emissiveIntensity}
              />
            </mesh>
            {/* Hub cap + lug bolts */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, sideSign * width * 0.14]}>
              <cylinderGeometry args={[radius * 0.22, radius * 0.26, width * 0.78, hubSeg]} />
              <meshStandardMaterial
                color={activePart === partKey ? '#F49B5A' : '#262b34'}
                metalness={0.7}
                roughness={0.35}
              />
            </mesh>
          </group>
        ))}
        {/* Brake drum inner */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -sideSign * width * 0.28]}>
          <cylinderGeometry args={[radius * 0.44, radius * 0.44, width * 0.4, 14]} />
          <meshStandardMaterial
            color="#3B3F47"
            metalness={0.75}
            roughness={0.4}
            emissive={activePart === 'brakes' ? ACCENT_HIGHLIGHT : BLACK}
            emissiveIntensity={activePart === 'brakes' ? 0.75 : 0}
          />
        </mesh>
      </group>
    </group>
  );
}

/** 1. Mahindra Bolero Pickup / Goods Vehicle — Detailed 3D Procedural Rig */
export function BoleroPickupModel({
  activePart,
  onHover,
  onSelect,
  lowDetail = false,
}: {
  activePart: string | null;
  onHover: (k: string | null) => void;
  onSelect: (k: string) => void;
  lowDetail?: boolean;
}) {
  const cabinHl = useHighlightEmissive('cabin', activePart);
  const engineHl = useHighlightEmissive('engine', activePart);
  const coolingHl = useHighlightEmissive('cooling', activePart);
  const suspHl = useHighlightEmissive('suspension', activePart);
  const elecHl = useHighlightEmissive('electrical', activePart);

  return (
    <group position={[0, 0, 0]}>
      {/* Chassis ladder frame */}
      <mesh position={[0, 0.56, 0.48]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.16, 0.12]} />
        <meshStandardMaterial color="#1B1F27" metalness={0.7} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.56, -0.48]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.16, 0.12]} />
        <meshStandardMaterial color="#1B1F27" metalness={0.7} roughness={0.45} />
      </mesh>

      {/* Engine Block (exposed glow under hood edge) */}
      <group
        position={[1.48, 0.88, 0]}
        {...makeInteraction({ partKey: 'engine', activePart, onHover, onSelect })}
      >
        <mesh castShadow>
          <boxGeometry args={[0.92, 0.56, 0.76]} />
          <meshStandardMaterial
            color="#3A404B"
            metalness={0.82}
            roughness={0.32}
            emissive={engineHl.emissive}
            emissiveIntensity={engineHl.emissiveIntensity}
          />
        </mesh>
        <mesh position={[0.05, 0.34, 0]}>
          <boxGeometry args={[0.65, 0.12, 0.52]} />
          <meshStandardMaterial color="#F49B5A" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>

      {/* Radiator & Cooling Grille */}
      <group
        position={[2.22, 0.92, 0]}
        {...makeInteraction({ partKey: 'cooling', activePart, onHover, onSelect })}
      >
        <mesh castShadow>
          <boxGeometry args={[0.14, 0.62, 1.15]} />
          <meshStandardMaterial
            color="#20252E"
            metalness={0.85}
            roughness={0.28}
            emissive={coolingHl.emissive}
            emissiveIntensity={coolingHl.emissiveIntensity}
          />
        </mesh>
        {/* Signature vertical chrome slats */}
        {[-0.4, -0.2, 0, 0.2, 0.4].map((z) => (
          <mesh key={z} position={[0.08, 0.04, z]}>
            <boxGeometry args={[0.04, 0.36, 0.05]} />
            <meshStandardMaterial color="#D6DCE6" metalness={0.95} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Cabin Body & Hood */}
      <group {...makeInteraction({ partKey: 'cabin', activePart, onHover, onSelect })}>
        {/* Lower hood */}
        <mesh position={[1.55, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.3, 1.66]} />
          <meshStandardMaterial
            color="#232833"
            metalness={0.78}
            roughness={0.22}
            emissive={cabinHl.emissive}
            emissiveIntensity={cabinHl.emissiveIntensity * 0.45}
          />
        </mesh>
        {/* Front cabin shell */}
        <mesh position={[0.48, 1.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 1.28, 1.72]} />
          <meshStandardMaterial
            color="#252B36"
            metalness={0.82}
            roughness={0.2}
            emissive={cabinHl.emissive}
            emissiveIntensity={cabinHl.emissiveIntensity * 0.45}
          />
        </mesh>
        {/* Accent stripe */}
        <mesh position={[0.92, 0.94, 0.87]}>
          <boxGeometry args={[2.25, 0.07, 0.02]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0.92, 0.94, -0.87]}>
          <boxGeometry args={[2.25, 0.07, 0.02]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.45} />
        </mesh>
        {/* Angled Windshield Glass (single-pass specular dark glass — zero mobile transmission stalls) */}
        <mesh position={[1.05, 1.56, 0]} rotation={[0, 0, -0.26]}>
          <boxGeometry args={[0.14, 0.62, 1.52]} />
          <meshStandardMaterial
            color="#0B1320"
            metalness={0.92}
            roughness={0.07}
            transparent
            opacity={0.9}
          />
        </mesh>
        {/* Side windows */}
        <mesh position={[0.48, 1.56, 0.865]}>
          <boxGeometry args={[0.92, 0.48, 0.03]} />
          <meshStandardMaterial color="#0A0F16" metalness={0.9} roughness={0.08} />
        </mesh>
        <mesh position={[0.48, 1.56, -0.865]}>
          <boxGeometry args={[0.92, 0.48, 0.03]} />
          <meshStandardMaterial color="#0A0F16" metalness={0.9} roughness={0.08} />
        </mesh>
        {/* Heavy front steel bumper */}
        <mesh position={[2.28, 0.62, 0]} castShadow>
          <boxGeometry args={[0.24, 0.24, 1.82]} />
          <meshStandardMaterial color="#14223E" metalness={0.75} roughness={0.38} />
        </mesh>
        {/* Side Mirrors */}
        <mesh position={[0.92, 1.48, 1.0]}>
          <boxGeometry args={[0.12, 0.28, 0.08]} />
          <meshStandardMaterial color="#181C23" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0.92, 1.48, -1.0]}>
          <boxGeometry args={[0.12, 0.28, 0.08]} />
          <meshStandardMaterial color="#181C23" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>

      {/* Pickup Cargo Goods Bed */}
      <group position={[-1.18, 0.96, 0]}>
        {/* Bed Floor */}
        <mesh position={[0, -0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.14, 1.76]} />
          <meshStandardMaterial color="#1A1E26" metalness={0.6} roughness={0.5} />
        </mesh>
        {/* Side cargo panels */}
        <mesh position={[0, 0.16, 0.84]} castShadow>
          <boxGeometry args={[2.1, 0.56, 0.09]} />
          <meshStandardMaterial color="#272D38" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.16, -0.84]} castShadow>
          <boxGeometry args={[2.1, 0.56, 0.09]} />
          <meshStandardMaterial color="#272D38" metalness={0.72} roughness={0.28} />
        </mesh>
        {/* Tailgate */}
        <mesh position={[-1.02, 0.16, 0]} castShadow>
          <boxGeometry args={[0.09, 0.56, 1.76]} />
          <meshStandardMaterial color="#222732" metalness={0.72} roughness={0.28} />
        </mesh>
        {/* Front bed bulkhead / roll rack */}
        <mesh position={[1.02, 0.36, 0]} castShadow>
          <boxGeometry args={[0.08, 0.96, 1.74]} />
          <meshStandardMaterial color="#1F242E" metalness={0.78} roughness={0.32} />
        </mesh>
      </group>

      {/* Leaf Spring Suspension Packs */}
      <group {...makeInteraction({ partKey: 'suspension', activePart, onHover, onSelect })}>
        {[-1.15, 1.45].map((x) =>
          [0.64, -0.64].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.48, z]}>
              <boxGeometry args={[0.92, 0.09, 0.1]} />
              <meshStandardMaterial
                color="#4B5260"
                metalness={0.85}
                roughness={0.32}
                emissive={suspHl.emissive}
                emissiveIntensity={suspHl.emissiveIntensity}
              />
            </mesh>
          ))
        )}
      </group>

      {/* Headlamps & Tail Lamps */}
      <group {...makeInteraction({ partKey: 'electrical', activePart, onHover, onSelect })}>
        {[0.64, -0.64].map((z) => (
          <mesh key={`hl-${z}`} position={[2.27, 0.98, z]}>
            <boxGeometry args={[0.06, 0.18, 0.28]} />
            <meshStandardMaterial
              color="#FFF4DD"
              emissive={activePart === 'electrical' ? '#F49B5A' : '#FFE8B6'}
              emissiveIntensity={activePart === 'electrical' ? 2.5 : 1.7}
            />
          </mesh>
        ))}
        {[0.68, -0.68].map((z) => (
          <mesh key={`tl-${z}`} position={[-2.24, 0.86, z]}>
            <boxGeometry args={[0.06, 0.16, 0.2]} />
            <meshStandardMaterial
              color="#FF2A1F"
              emissive="#FF2A1F"
              emissiveIntensity={activePart === 'electrical' ? 2.2 : 1.2}
            />
          </mesh>
        ))}
      </group>

      {/* Wheels */}
      <CommercialWheel
        position={[1.45, 0.46, 0.88]}
        radius={0.44}
        lowDetail={lowDetail}
        partKey="front-wheel"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[1.45, 0.46, -0.88]}
        radius={0.44}
        lowDetail={lowDetail}
        partKey="brakes"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[-1.18, 0.46, 0.88]}
        radius={0.44}
        lowDetail={lowDetail}
        partKey="suspension"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[-1.18, 0.46, -0.88]}
        radius={0.44}
        lowDetail={lowDetail}
        partKey="suspension"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
    </group>
  );
}

/** 2. Eicher Commercial Truck — Cab-over Freight Platform */
export function EicherTruckModel({
  activePart,
  onHover,
  onSelect,
  lowDetail = false,
}: {
  activePart: string | null;
  onHover: (k: string | null) => void;
  onSelect: (k: string) => void;
  lowDetail?: boolean;
}) {
  const cabinHl = useHighlightEmissive('cabin', activePart);
  const engineHl = useHighlightEmissive('engine', activePart);
  const gearboxHl = useHighlightEmissive('gearbox', activePart);
  const filterHl = useHighlightEmissive('filters', activePart);
  const steerHl = useHighlightEmissive('steering', activePart);
  const suspHl = useHighlightEmissive('suspension', activePart);

  return (
    <group position={[0, 0, 0]}>
      {/* Main Heavy Steel Frame */}
      <mesh position={[-0.2, 0.68, 0.56]} castShadow>
        <boxGeometry args={[5.4, 0.2, 0.14]} />
        <meshStandardMaterial color="#181C23" metalness={0.78} roughness={0.4} />
      </mesh>
      <mesh position={[-0.2, 0.68, -0.56]} castShadow>
        <boxGeometry args={[5.4, 0.2, 0.14]} />
        <meshStandardMaterial color="#181C23" metalness={0.78} roughness={0.4} />
      </mesh>

      {/* Cab-Over Engine Cabin */}
      <group {...makeInteraction({ partKey: 'cabin', activePart, onHover, onSelect })}>
        <mesh position={[1.95, 1.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.62, 1.88, 2.02]} />
          <meshStandardMaterial
            color="#202530"
            metalness={0.82}
            roughness={0.22}
            emissive={cabinHl.emissive}
            emissiveIntensity={cabinHl.emissiveIntensity * 0.45}
          />
        </mesh>
        {/* Metallic orange livery band */}
        <mesh position={[1.96, 1.24, 1.02]}>
          <boxGeometry args={[1.62, 0.12, 0.02]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[1.96, 1.24, -1.02]}>
          <boxGeometry args={[1.62, 0.12, 0.02]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.6} />
        </mesh>
        {/* Aerodynamic roof fairing */}
        <mesh position={[1.82, 2.86, 0]} rotation={[0, 0, -0.25]}>
          <boxGeometry args={[1.25, 0.48, 1.92]} />
          <meshStandardMaterial color="#1B202A" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Large Panoramic Windshield */}
        <mesh position={[2.76, 1.98, 0]}>
          <boxGeometry args={[0.06, 0.78, 1.82]} />
          <meshStandardMaterial color="#0A1018" metalness={0.95} roughness={0.05} />
        </mesh>
        {/* Grille & Bumper */}
        <mesh position={[2.78, 1.15, 0]}>
          <boxGeometry args={[0.06, 0.54, 1.38]} />
          <meshStandardMaterial color="#0F1217" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[2.78, 0.72, 0]} castShadow>
          <boxGeometry args={[0.26, 0.3, 2.1]} />
          <meshStandardMaterial color="#13161C" metalness={0.75} roughness={0.35} />
        </mesh>
        {/* Headlights */}
        {[0.76, -0.76].map((z) => (
          <mesh key={z} position={[2.84, 0.76, z]}>
            <boxGeometry args={[0.05, 0.16, 0.34]} />
            <meshStandardMaterial color="#FFF3D9" emissive="#FFE3AA" emissiveIntensity={1.8} />
          </mesh>
        ))}
      </group>

      {/* Engine Unit beneath Cab */}
      <mesh
        position={[1.72, 0.86, 0]}
        {...makeInteraction({ partKey: 'engine', activePart, onHover, onSelect })}
      >
        <boxGeometry args={[1.1, 0.58, 0.92]} />
        <meshStandardMaterial
          color="#3A404D"
          metalness={0.86}
          roughness={0.28}
          emissive={engineHl.emissive}
          emissiveIntensity={engineHl.emissiveIntensity}
        />
      </mesh>

      {/* Gearbox & Clutch Housing */}
      <mesh
        position={[0.68, 0.76, 0]}
        rotation={[0, 0, Math.PI / 2]}
        {...makeInteraction({ partKey: 'gearbox', activePart, onHover, onSelect })}
      >
        <cylinderGeometry args={[0.26, 0.32, 0.96, 16]} />
        <meshStandardMaterial
          color="#48505F"
          metalness={0.88}
          roughness={0.26}
          emissive={gearboxHl.emissive}
          emissiveIntensity={gearboxHl.emissiveIntensity}
        />
      </mesh>

      {/* Air Cleaner / Filter Assembly */}
      <mesh
        position={[-0.25, 0.88, 0.88]}
        rotation={[0, 0, Math.PI / 2]}
        {...makeInteraction({ partKey: 'filters', activePart, onHover, onSelect })}
      >
        <cylinderGeometry args={[0.22, 0.22, 0.62, 18]} />
        <meshStandardMaterial
          color="#2C313C"
          metalness={0.72}
          roughness={0.35}
          emissive={filterHl.emissive}
          emissiveIntensity={filterHl.emissiveIntensity}
        />
      </mesh>

      {/* Steering Column / Drag Link */}
      <mesh
        position={[1.55, 0.72, -0.78]}
        {...makeInteraction({ partKey: 'steering', activePart, onHover, onSelect })}
      >
        <boxGeometry args={[0.92, 0.12, 0.14]} />
        <meshStandardMaterial
          color="#6B7280"
          metalness={0.9}
          roughness={0.25}
          emissive={steerHl.emissive}
          emissiveIntensity={steerHl.emissiveIntensity}
        />
      </mesh>

      {/* Enclosed Corrugated Freight Container Box */}
      <group position={[-1.08, 2.02, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.95, 2.28, 2.12]} />
          <meshStandardMaterial color="#181C24" metalness={0.62} roughness={0.34} />
        </mesh>
        {/* Subtle vertical ribs */}
        {[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map((x) => (
          <mesh key={x} position={[x, 0, 1.07]}>
            <boxGeometry args={[0.06, 2.18, 0.03]} />
            <meshStandardMaterial color="#272D3A" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}
        {/* Metallic orange corner rails */}
        <mesh position={[0, -1.1, 1.08]}>
          <boxGeometry args={[3.98, 0.08, 0.04]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Rear Suspension Pack */}
      <group {...makeInteraction({ partKey: 'suspension', activePart, onHover, onSelect })}>
        {[0.76, -0.76].map((z) => (
          <mesh key={z} position={[-1.48, 0.56, z]}>
            <boxGeometry args={[1.25, 0.12, 0.14]} />
            <meshStandardMaterial
              color="#4B5260"
              metalness={0.85}
              roughness={0.32}
              emissive={suspHl.emissive}
              emissiveIntensity={suspHl.emissiveIntensity}
            />
          </mesh>
        ))}
      </group>

      {/* Wheels (Front single, Rear dual) */}
      <CommercialWheel
        position={[1.92, 0.52, 0.96]}
        radius={0.5}
        width={0.3}
        lowDetail={lowDetail}
        partKey="front-wheel"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[1.92, 0.52, -0.96]}
        radius={0.5}
        width={0.3}
        lowDetail={lowDetail}
        partKey="steering"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[-1.48, 0.52, 0.96]}
        radius={0.5}
        width={0.28}
        dual
        lowDetail={lowDetail}
        partKey="suspension"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[-1.48, 0.52, -0.96]}
        radius={0.5}
        width={0.28}
        dual
        lowDetail={lowDetail}
        partKey="suspension"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
    </group>
  );
}

/** 3. Heavy Duty Multi-Axle Commercial Lorry */
export function HeavyLorryModel({
  activePart,
  onHover,
  onSelect,
  lowDetail = false,
}: {
  activePart: string | null;
  onHover: (k: string | null) => void;
  onSelect: (k: string) => void;
  lowDetail?: boolean;
}) {
  const engineHl = useHighlightEmissive('engine', activePart);
  const coolingHl = useHighlightEmissive('cooling', activePart);
  const suspHl = useHighlightEmissive('suspension', activePart);
  const gearboxHl = useHighlightEmissive('gearbox', activePart);
  const elecHl = useHighlightEmissive('electrical', activePart);

  return (
    <group position={[0, 0, 0]}>
      {/* Extra-long twin heavy steel rails */}
      <mesh position={[0, 0.72, 0.62]} castShadow>
        <boxGeometry args={[6.5, 0.24, 0.16]} />
        <meshStandardMaterial color="#161A22" metalness={0.82} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.72, -0.62]} castShadow>
        <boxGeometry args={[6.5, 0.24, 0.16]} />
        <meshStandardMaterial color="#161A22" metalness={0.82} roughness={0.36} />
      </mesh>

      {/* Heavy Duty Cab + Hood */}
      <group>
        {/* Main Cab */}
        <mesh position={[2.22, 1.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 2.02, 2.22]} />
          <meshStandardMaterial color="#1E222B" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Sleeper roof crown */}
        <mesh position={[2.12, 3.0, 0]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[1.5, 0.42, 2.12]} />
          <meshStandardMaterial color="#161A22" metalness={0.78} roughness={0.24} />
        </mesh>
        {/* Windshield */}
        <mesh position={[3.11, 2.15, 0]}>
          <boxGeometry args={[0.06, 0.76, 1.98]} />
          <meshStandardMaterial color="#070C12" metalness={0.96} roughness={0.04} />
        </mesh>
        {/* Twin Chrome Exhaust Stacks */}
        {[1.14, -1.14].map((z) => (
          <mesh key={z} position={[1.28, 2.15, z]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 2.45, 16]} />
            <meshStandardMaterial color="#CCD5E3" metalness={0.95} roughness={0.14} />
          </mesh>
        ))}
        {/* Heavy front steel bumper + bull bar */}
        <mesh position={[3.18, 0.76, 0]} castShadow>
          <boxGeometry args={[0.28, 0.36, 2.28]} />
          <meshStandardMaterial color="#12151B" metalness={0.82} roughness={0.32} />
        </mesh>
        {/* Orange Accent trim */}
        <mesh position={[2.22, 1.32, 1.12]}>
          <boxGeometry args={[1.72, 0.14, 0.02]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[2.22, 1.32, -1.12]}>
          <boxGeometry args={[1.72, 0.14, 0.02]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.65} />
        </mesh>
      </group>

      {/* Intercooler & Radiator Front Grille */}
      <mesh
        position={[3.12, 1.36, 0]}
        {...makeInteraction({ partKey: 'cooling', activePart, onHover, onSelect })}
      >
        <boxGeometry args={[0.09, 0.72, 1.48]} />
        <meshStandardMaterial
          color="#2A303C"
          metalness={0.9}
          roughness={0.22}
          emissive={coolingHl.emissive}
          emissiveIntensity={coolingHl.emissiveIntensity}
        />
      </mesh>

      {/* High-Displacement Engine Block */}
      <mesh
        position={[2.12, 0.96, 0]}
        {...makeInteraction({ partKey: 'engine', activePart, onHover, onSelect })}
      >
        <boxGeometry args={[1.3, 0.72, 1.05]} />
        <meshStandardMaterial
          color="#3A404B"
          metalness={0.88}
          roughness={0.26}
          emissive={engineHl.emissive}
          emissiveIntensity={engineHl.emissiveIntensity}
        />
      </mesh>

      {/* Transmission & Clutch */}
      <mesh
        position={[0.85, 0.8, 0]}
        rotation={[0, 0, Math.PI / 2]}
        {...makeInteraction({ partKey: 'gearbox', activePart, onHover, onSelect })}
      >
        <cylinderGeometry args={[0.3, 0.36, 1.15, 16]} />
        <meshStandardMaterial
          color="#4C5565"
          metalness={0.9}
          roughness={0.24}
          emissive={gearboxHl.emissive}
          emissiveIntensity={gearboxHl.emissiveIntensity}
        />
      </mesh>

      {/* Twin cylindrical diesel tanks */}
      {[0.92, -0.92].map((z) => (
        <mesh key={z} position={[0.42, 0.74, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.28, 0.28, 1.38, 18]} />
          <meshStandardMaterial color="#8F97A5" metalness={0.86} roughness={0.24} />
        </mesh>
      ))}

      {/* Heavy Open Load Deck / Reinforced Tipper Body */}
      <group position={[-1.22, 1.62, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.42, 1.48, 2.24]} />
          <meshStandardMaterial color="#181C23" metalness={0.68} roughness={0.38} />
        </mesh>
        {/* Structural side ribs */}
        {[-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8].map((x) => (
          <mesh key={x} position={[x, 0, 1.14]}>
            <boxGeometry args={[0.12, 1.5, 0.06]} />
            <meshStandardMaterial color="#2C3340" metalness={0.78} roughness={0.3} />
          </mesh>
        ))}
        {/* Top metallic orange safety rail */}
        <mesh position={[0, 0.76, 1.14]}>
          <boxGeometry args={[4.44, 0.08, 0.06]} />
          <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={0.45} />
        </mesh>
      </group>

      {/* Tandem Bogie Leaf Suspension */}
      <group {...makeInteraction({ partKey: 'suspension', activePart, onHover, onSelect })}>
        {[0.86, -0.86].map((z) => (
          <mesh key={z} position={[-1.92, 0.62, z]}>
            <boxGeometry args={[2.1, 0.14, 0.16]} />
            <meshStandardMaterial
              color="#4D5463"
              metalness={0.85}
              roughness={0.32}
              emissive={suspHl.emissive}
              emissiveIntensity={suspHl.emissiveIntensity}
            />
          </mesh>
        ))}
      </group>

      {/* 24V Electrical Headlamps & Roof Marker Bar */}
      <group {...makeInteraction({ partKey: 'electrical', activePart, onHover, onSelect })}>
        {[0.84, -0.84].map((z) => (
          <mesh key={z} position={[3.22, 0.88, z]}>
            <boxGeometry args={[0.06, 0.18, 0.36]} />
            <meshStandardMaterial
              color="#FFF4DD"
              emissive={activePart === 'electrical' ? '#F49B5A' : '#FFE7BA'}
              emissiveIntensity={activePart === 'electrical' ? 2.6 : 1.9}
            />
          </mesh>
        ))}
        {[-0.6, -0.3, 0, 0.3, 0.6].map((z) => (
          <mesh key={`mk-${z}`} position={[2.86, 3.04, z]}>
            <boxGeometry args={[0.06, 0.06, 0.14]} />
            <meshStandardMaterial color="#F49B5A" emissive="#F49B5A" emissiveIntensity={2.2} />
          </mesh>
        ))}
      </group>

      {/* 3-Axle / 10-Wheeler Configuration */}
      <CommercialWheel
        position={[2.35, 0.56, 1.04]}
        radius={0.54}
        width={0.32}
        lowDetail={lowDetail}
        partKey="front-wheel"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[2.35, 0.56, -1.04]}
        radius={0.54}
        width={0.32}
        lowDetail={lowDetail}
        partKey="front-wheel"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      {/* Rear Axle 1 (Duals) */}
      <CommercialWheel
        position={[-1.32, 0.56, 1.04]}
        radius={0.54}
        width={0.28}
        dual
        lowDetail={lowDetail}
        partKey="brakes"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[-1.32, 0.56, -1.04]}
        radius={0.54}
        width={0.28}
        dual
        lowDetail={lowDetail}
        partKey="brakes"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      {/* Rear Axle 2 (Duals) */}
      <CommercialWheel
        position={[-2.58, 0.56, 1.04]}
        radius={0.54}
        width={0.28}
        dual
        lowDetail={lowDetail}
        partKey="suspension"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
      <CommercialWheel
        position={[-2.58, 0.56, -1.04]}
        radius={0.54}
        width={0.28}
        dual
        lowDetail={lowDetail}
        partKey="suspension"
        activePart={activePart}
        onHover={onHover}
        onSelect={onSelect}
      />
    </group>
  );
}
