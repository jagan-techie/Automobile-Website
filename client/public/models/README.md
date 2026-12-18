# Photorealistic 360° 3D Vehicle Models (`.glb`)

The Hero Showroom automatically detects real `.glb` 3D models placed in this folder and renders them in full **360° interactive Three.js / React Three Fiber** with studio lighting, shadows, auto-rotate, and drag/touch orbit — zero code changes required!

## Expected Filenames

- `bolero.glb` — Mahindra Bolero Pickup / Goods Vehicle
- `eicher.glb` — Eicher Commercial Cargo Truck
- `lorry.glb` — Heavy-Duty Multi-Axle Lorry

## How to Generate Exact Matching `.glb` Models from Your Studio Renders

1. Open an Image-to-3D tool such as **Meshy.ai**, **Tripo3D**, or **Hyper3D Rodin**.
2. Upload the matching studio render from `client/public/images/vehicles/`:
   - `bolero-hero.jpg` → export as **`bolero.glb`**
   - `eicher-hero.jpg` → export as **`eicher.glb`**
   - `lorry-hero.jpg` → export as **`lorry.glb`**
3. Save the exported `.glb` files into this folder (`client/public/models/`).
4. Refresh `http://localhost:5173` and click **360° View** — your exact photorealistic models will load automatically!
