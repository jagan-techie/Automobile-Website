import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Truck, ChevronRight } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';

export function VehicleFinder() {
  const { vehicles, categories } = useSiteConfig();
  const navigate = useNavigate();

  const [vehicleCat, setVehicleCat] = useState('');
  const [modelSlug, setModelSlug] = useState('');
  const [variant, setVariant] = useState('');
  const [categorySlug, setCategorySlug] = useState('');

  const filteredModels = useMemo(
    () => (vehicleCat ? vehicles.filter((v) => v.category === vehicleCat) : vehicles),
    [vehicles, vehicleCat]
  );

  const selectedModel = useMemo(
    () => vehicles.find((v) => v.slug === modelSlug),
    [vehicles, modelSlug]
  );

  const handleFind = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (modelSlug) sp.set('vehicle', modelSlug);
    else if (vehicleCat) sp.set('vehicle', vehicleCat);
    if (variant) sp.set('variant', variant);
    if (categorySlug) sp.set('category', categorySlug);
    navigate(`/catalog?${sp.toString()}`);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B82F6]/15 text-[#3B82F6]">
          <Truck className="h-4 w-4" />
        </div>
        <div>
          <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
            Vehicle Compatibility Finder
          </h3>
          <p className="text-xs text-[#9AA6B8]">
            Select your vehicle line, model, and variant to filter exact-fit spare parts.
          </p>
        </div>
      </div>

      <form onSubmit={handleFind} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
          <option value="">All Vehicle Categories</option>
          <option value="bolero">Mahindra Bolero / Pickup</option>
          <option value="eicher">Eicher Commercial</option>
          <option value="heavy-lorry">Heavy Trucks &amp; Lorries</option>
          <option value="commercial">Other Commercial</option>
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
          <option value="">All Models</option>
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
          <option value="">All Variants</option>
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
          aria-label="Spare part category"
        >
          <option value="">All Part Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <button type="submit" className="btn-primary h-[42px] w-full">
          <Search className="h-4 w-4" />
          Find Parts
          <ChevronRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
