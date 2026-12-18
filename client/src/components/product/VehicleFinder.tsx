import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Truck, ChevronRight, BookmarkCheck, X } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useMyVehicle } from '../../context/VehicleContext';
import { useToast } from '../../context/ToastContext';

export function VehicleFinder() {
  const { vehicles, categories } = useSiteConfig();
  const { myVehicle, setMyVehicle, clearMyVehicle } = useMyVehicle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [vehicleCat, setVehicleCat] = useState(myVehicle?.category || '');
  const [brand, setBrand] = useState(myVehicle?.brand || '');
  const [modelSlug, setModelSlug] = useState(myVehicle?.slug || '');
  const [variant, setVariant] = useState(myVehicle?.variant || '');
  const [categorySlug, setCategorySlug] = useState('');
  const [partQuery, setPartQuery] = useState('');

  const brands = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.brand))).sort(),
    [vehicles]
  );

  const filteredModels = useMemo(
    () =>
      vehicles.filter(
        (v) => (!vehicleCat || v.category === vehicleCat) && (!brand || v.brand === brand)
      ),
    [vehicles, vehicleCat, brand]
  );

  const selectedModel = useMemo(
    () => vehicles.find((v) => v.slug === modelSlug),
    [vehicles, modelSlug]
  );

  const handleFind = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (modelSlug) {
      sp.set('vehicle', modelSlug);
      setMyVehicle({
        category: vehicleCat || selectedModel?.category,
        brand: brand || selectedModel?.brand,
        slug: modelSlug,
        name: selectedModel?.name || modelSlug,
        variant: variant || undefined,
      });
      showToast(`Saved "${selectedModel?.name || modelSlug}" as My Vehicle`, 'success');
    } else if (vehicleCat) {
      sp.set('vehicle', vehicleCat);
      setMyVehicle({
        category: vehicleCat,
        brand: brand || undefined,
        name:
          vehicleCat === 'bolero'
            ? 'Mahindra Bolero / Pickup'
            : vehicleCat === 'eicher'
              ? 'Eicher Commercial'
              : vehicleCat === 'heavy-lorry'
                ? 'Heavy Trucks & Lorries'
                : 'Commercial Vehicles',
      });
    }
    if (variant) sp.set('variant', variant);
    if (categorySlug) sp.set('category', categorySlug);
    if (partQuery.trim()) sp.set('q', partQuery.trim());
    navigate(`/catalog?${sp.toString()}`);
  };

  return (
    <div className="glass-panel rounded-xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#C6A15B]">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-white">
              Parts Finder &amp; Vehicle Compatibility
            </h3>
            <p className="text-xs text-[#A3A096]">
              Select your vehicle to save it as <strong className="text-white">My Vehicle</strong>, or search directly by OEM / part number / SKU.
            </p>
          </div>
        </div>

        {myVehicle && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#C6A15B]/35 bg-[#C6A15B]/10 px-3 py-1.5 text-xs text-white">
            <BookmarkCheck className="h-3.5 w-3.5 text-[#D6B472]" />
            <span>
              My Vehicle: <strong>{myVehicle.name}</strong>
              {myVehicle.variant ? ` · ${myVehicle.variant}` : ''}
            </span>
            <button
              type="button"
              onClick={clearMyVehicle}
              className="rounded p-0.5 text-[#A3A096] hover:text-white"
              aria-label="Clear saved vehicle"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleFind} className="space-y-3">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={vehicleCat}
            onChange={(e) => {
              setVehicleCat(e.target.value);
              setModelSlug('');
              setVariant('');
            }}
            className="input-field"
            aria-label="Vehicle category"
          >
            <option value="">Vehicle Category</option>
            <option value="bolero">Bolero / Pickup (LCV)</option>
            <option value="eicher">Eicher Commercial (MDV)</option>
            <option value="heavy-lorry">Heavy Trucks &amp; Lorries</option>
            <option value="commercial">Other Commercial</option>
          </select>

          <select
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value);
              setModelSlug('');
              setVariant('');
            }}
            className="input-field"
            aria-label="Manufacturer"
          >
            <option value="">Manufacturer</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={modelSlug}
            onChange={(e) => {
              setModelSlug(e.target.value);
              setVariant('');
            }}
            className="input-field"
            aria-label="Vehicle model"
          >
            <option value="">Vehicle Model</option>
            {filteredModels.map((v) => (
              <option key={v._id} value={v.slug}>
                {v.name}
              </option>
            ))}
          </select>

          <select
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
            disabled={!selectedModel || selectedModel.variants.length === 0}
            className="input-field disabled:opacity-50"
            aria-label="Vehicle variant"
          >
            <option value="">Variant</option>
            {(selectedModel?.variants || []).map((vr) => (
              <option key={vr} value={vr}>
                {vr}
              </option>
            ))}
          </select>

          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="input-field"
            aria-label="Part category"
          >
            <option value="">Part Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76746C]" />
            <input
              type="text"
              value={partQuery}
              onChange={(e) => setPartQuery(e.target.value)}
              placeholder="Search by OEM part number, SKU, product name, or cross-reference..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary h-[42px] shrink-0 px-6">
            Find Compatible Parts
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
