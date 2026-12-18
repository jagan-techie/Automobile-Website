export type VehicleHeroKey = 'bolero' | 'eicher' | 'lorry';

export interface HotspotDefinition {
  key: string;
  label: string;
  categorySlug: string;
  position: [number, number, number];
  /** Percent coordinates overlaid on the photorealistic 3D studio render */
  xPct: number;
  yPct: number;
  shortHint: string;
}

export interface ShowcaseVehicleMeta {
  key: VehicleHeroKey;
  indexLabel: string;
  name: string;
  category: string;
  vehicleSlug: string;
  image: string;
  description: string;
  specs: { label: string; value: string }[];
  accentColor: string;
  hotspots: HotspotDefinition[];
}

export const SHOWCASE_VEHICLES: ShowcaseVehicleMeta[] = [
  {
    key: 'bolero',
    indexLabel: '01',
    name: 'Mahindra Bolero Goods Vehicle',
    category: 'Light Commercial Pickup & Cargo',
    vehicleSlug: 'mahindra-bolero-pickup',
    image: '/images/vehicles/bolero-hero.jpg',
    description:
      'Engineered for high-payload regional haulage and rough-road uptime. Inspect OEM-spec engine, wheel, brake, and suspension assemblies directly in 3D.',
    specs: [
      { label: 'Vehicle Class', value: 'LCV Pickup' },
      { label: 'Part Coverage', value: 'Engine · Chassis · Body' },
      { label: 'Buyers', value: 'Retail · Workshop · Fleet' },
    ],
    accentColor: '#D95A2B',
    hotspots: [
      { key: 'engine', label: 'Engine Assembly', categorySlug: 'engine-parts', position: [1.55, 0.95, 0.35], xPct: 68, yPct: 48, shortHint: 'Powertrain & overhaul kits' },
      { key: 'front-wheel', label: 'Front Wheel Assembly', categorySlug: 'wheel-hub', position: [1.45, 0.48, 0.98], xPct: 55, yPct: 73, shortHint: 'Hub, bearings & rim hardware' },
      { key: 'brakes', label: 'Brake System', categorySlug: 'brake-systems', position: [1.45, 0.38, -0.95], xPct: 79, yPct: 72, shortHint: 'Drums, shoes & cylinders' },
      { key: 'suspension', label: 'Leaf Spring Suspension', categorySlug: 'suspension', position: [-1.1, 0.56, 0.85], xPct: 24, yPct: 68, shortHint: 'Multi-leaf packs & shackles' },
      { key: 'cooling', label: 'Radiator & Cooling', categorySlug: 'cooling-systems', position: [2.25, 0.92, 0.0], xPct: 76, yPct: 54, shortHint: 'Radiators, fans & hoses' },
      { key: 'cabin', label: 'Cabin & Body Panels', categorySlug: 'body-parts', position: [0.45, 1.62, 0.85], xPct: 44, yPct: 39, shortHint: 'Bumpers, doors & mirrors' },
      { key: 'electrical', label: 'Headlamps & Electrical', categorySlug: 'electrical', position: [2.25, 0.98, 0.72], xPct: 65, yPct: 54, shortHint: '12V lamps, starters & relays' },
    ],
  },
  {
    key: 'eicher',
    indexLabel: '02',
    name: 'Eicher Commercial Truck',
    category: 'Medium-Duty Distribution Freight',
    vehicleSlug: 'eicher-commercial-truck',
    image: '/images/vehicles/eicher-hero.jpg',
    description:
      'High-efficiency cab-over freight architecture built for relentless urban and highway delivery. Explore gearbox, filters, steering, and brake components.',
    specs: [
      { label: 'Vehicle Class', value: 'MDV Cargo Truck' },
      { label: 'Part Coverage', value: 'Driveline · Air Brakes · Filters' },
      { label: 'Buyers', value: 'Wholesale · Dealers · Fleets' },
    ],
    accentColor: '#FF6B2B',
    hotspots: [
      { key: 'engine', label: 'Engine Assembly', categorySlug: 'engine-parts', position: [1.95, 1.05, 0.35], xPct: 70, yPct: 61, shortHint: 'Cab-over diesel engine spares' },
      { key: 'front-wheel', label: 'Front Wheel Assembly', categorySlug: 'wheel-hub', position: [1.9, 0.56, 1.05], xPct: 53, yPct: 74, shortHint: 'Heavy front hub & seals' },
      { key: 'gearbox', label: 'Clutch & Gearbox', categorySlug: 'clutch-gearbox', position: [0.65, 0.78, 0.82], xPct: 44, yPct: 69, shortHint: 'Clutch plates & synchromesh' },
      { key: 'filters', label: 'Air & Fuel Filters', categorySlug: 'filters', position: [-0.25, 1.02, 1.02], xPct: 37, yPct: 66, shortHint: 'Service filter elements' },
      { key: 'steering', label: 'Steering Assembly', categorySlug: 'steering', position: [1.52, 0.88, -1.0], xPct: 75, yPct: 72, shortHint: 'Drag links & king pin kits' },
      { key: 'cabin', label: 'Cab Body & Grille', categorySlug: 'body-parts', position: [1.95, 2.05, 0.9], xPct: 65, yPct: 42, shortHint: 'Panels, mirrors & bumpers' },
      { key: 'suspension', label: 'Suspension & Axles', categorySlug: 'suspension', position: [-1.5, 0.62, 1.0], xPct: 28, yPct: 70, shortHint: 'Parabolic springs & U-bolts' },
    ],
  },
  {
    key: 'lorry',
    indexLabel: '03',
    name: 'Heavy Duty Commercial Lorry',
    category: 'Multi-Axle Interstate Haulage',
    vehicleSlug: 'heavy-duty-lorry',
    image: '/images/vehicles/lorry-hero.jpg',
    description:
      'Extreme-load multi-axle lorry built for interstate freight and tipper operations. Hover or tap critical driveline, bogie suspension, and braking assemblies.',
    specs: [
      { label: 'Vehicle Class', value: 'HCV Multi-Axle' },
      { label: 'Part Coverage', value: 'Bogie · Brakes · Transmission' },
      { label: 'Buyers', value: 'Bulk Wholesale · Workshops' },
    ],
    accentColor: '#FF4E14',
    hotspots: [
      { key: 'engine', label: 'Heavy Engine Assembly', categorySlug: 'engine-parts', position: [2.45, 1.25, 0.3], xPct: 77, yPct: 56, shortHint: 'High-displacement engine kits' },
      { key: 'cooling', label: 'Intercooler & Radiator', categorySlug: 'cooling-systems', position: [3.1, 1.25, 0.0], xPct: 81, yPct: 63, shortHint: 'Heavy core cooling systems' },
      { key: 'front-wheel', label: 'Front Steer Wheel', categorySlug: 'wheel-hub', position: [2.35, 0.62, 1.15], xPct: 61, yPct: 76, shortHint: '10-stud commercial hubs' },
      { key: 'brakes', label: 'Air Brake Drum Kit', categorySlug: 'brake-systems', position: [-1.45, 0.58, 1.18], xPct: 29, yPct: 73, shortHint: 'Multi-axle air brake sets' },
      { key: 'suspension', label: 'Tandem Leaf Suspension', categorySlug: 'suspension', position: [-2.1, 0.72, 1.12], xPct: 20, yPct: 71, shortHint: 'Heavy bogie spring packs' },
      { key: 'gearbox', label: 'Transmission & Clutch', categorySlug: 'clutch-gearbox', position: [0.85, 0.85, 0.92], xPct: 43, yPct: 69, shortHint: 'Heavy torque clutch kits' },
      { key: 'electrical', label: '24V Electrical & Lamps', categorySlug: 'electrical', position: [3.05, 1.05, 0.92], xPct: 75, yPct: 33, shortHint: '24V alternators & markers' },
    ],
  },
];
