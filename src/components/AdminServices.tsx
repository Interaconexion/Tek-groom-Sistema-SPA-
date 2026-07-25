/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Service, ExtraAddon, DogSize, ServiceCategory } from '../types';
import { Sparkles, Edit, Save, Plus, ArrowUpRight, Shield, BadgePercent, Trash2, X } from 'lucide-react';

interface AdminServicesProps {
  services: Service[];
  extras: ExtraAddon[];
  onUpdateServicePrices: (serviceId: string, size: DogSize, newPrice: number, newDuration: number) => void;
  onUpdateServiceBuffer: (serviceId: string, buffer: number) => void;
  onDeleteService?: (serviceId: string) => void;
  onUpdateServiceInfo?: (serviceId: string, name: string, description: string, category: ServiceCategory) => void;
  onAddService?: (newService: Service) => void;
  onUpdateExtraInfo?: (extraId: string, name: string, description: string, price: number, durationMin: number) => void;
  onAddExtra?: (newExtra: ExtraAddon) => void;
  onDeleteExtra?: (extraId: string) => void;
}

export default function AdminServices({
  services,
  extras,
  onUpdateServicePrices,
  onUpdateServiceBuffer,
  onDeleteService,
  onUpdateServiceInfo,
  onAddService,
  onUpdateExtraInfo,
  onAddExtra,
  onDeleteExtra
}: AdminServicesProps) {

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editPrices, setEditPrices] = useState<Record<DogSize, number>>({ pequeño: 0, mediano: 0, grande: 0, gigante: 0 });
  const [editDurations, setEditDurations] = useState<Record<DogSize, number>>({ pequeño: 0, mediano: 0, grande: 0, gigante: 0 });
  const [editBuffer, setEditBuffer] = useState<number>(15);
  const [editName, setEditName] = useState<string>('');
  const [editDescription, setEditDescription] = useState<string>('');
  const [editCategory, setEditCategory] = useState<ServiceCategory>('baño');

  // Add Service Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState<ServiceCategory>('baño');
  const [newServiceBuffer, setNewServiceBuffer] = useState<number>(15);
  const [newServicePrices, setNewServicePrices] = useState<Record<DogSize, number>>({
    pequeño: 20000,
    mediano: 30000,
    grande: 40000,
    gigante: 50000,
  });
  const [newServiceDurations, setNewServiceDurations] = useState<Record<DogSize, number>>({
    pequeño: 45,
    mediano: 60,
    grande: 90,
    gigante: 120,
  });

  // Editing Extra States
  const [editingExtraId, setEditingExtraId] = useState<string | null>(null);
  const [editExtraName, setEditExtraName] = useState<string>('');
  const [editExtraDesc, setEditExtraDesc] = useState<string>('');
  const [editExtraPrice, setEditExtraPrice] = useState<number>(0);
  const [editExtraDuration, setEditExtraDuration] = useState<number>(10);

  // Add Extra Form States
  const [showAddExtraForm, setShowAddExtraForm] = useState(false);
  const [newExtraName, setNewExtraName] = useState('');
  const [newExtraDesc, setNewExtraDesc] = useState('');
  const [newExtraPrice, setNewExtraPrice] = useState<number>(5000);
  const [newExtraDuration, setNewExtraDuration] = useState<number>(10);

  const startEditingExtra = (ex: ExtraAddon) => {
    setEditingExtraId(ex.id);
    setEditExtraName(ex.name);
    setEditExtraDesc(ex.description);
    setEditExtraPrice(ex.price);
    setEditExtraDuration(ex.durationMin);
  };

  const handleSaveExtra = (extraId: string) => {
    onUpdateExtraInfo?.(extraId, editExtraName, editExtraDesc, editExtraPrice, editExtraDuration);
    setEditingExtraId(null);
  };

  const handleAddExtraSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExtraName.trim()) return;

    const newExtra: ExtraAddon = {
      id: 'e-custom-' + Math.random().toString(36).substr(2, 5),
      name: newExtraName,
      description: newExtraDesc,
      price: newExtraPrice,
      durationMin: newExtraDuration
    };

    onAddExtra?.(newExtra);

    // Reset Form
    setNewExtraName('');
    setNewExtraDesc('');
    setNewExtraPrice(5000);
    setNewExtraDuration(10);
    setShowAddExtraForm(false);
  };

  const startEditing = (s: Service) => {
    setEditingServiceId(s.id);
    setEditPrices({ ...s.priceMap });
    setEditDurations({ ...s.durationMin });
    setEditBuffer(s.bufferMin);
    setEditName(s.name);
    setEditDescription(s.description);
    setEditCategory(s.category);
  };

  const handleSavePrices = (serviceId: string) => {
    // Dispatch changes to parent state
    const sizes: DogSize[] = ['pequeño', 'mediano', 'grande', 'gigante'];
    sizes.forEach(size => {
      onUpdateServicePrices(serviceId, size, editPrices[size], editDurations[size]);
    });
    onUpdateServiceBuffer(serviceId, editBuffer);
    onUpdateServiceInfo?.(serviceId, editName, editDescription, editCategory);
    setEditingServiceId(null);
  };

  const handleAddServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;

    const standardShampooYield: Record<DogSize, number> = {
      pequeño: 50,
      mediano: 100,
      grande: 180,
      gigante: 250
    };

    const newService: Service = {
      id: 's-custom-' + Math.random().toString(36).substr(2, 5),
      name: newServiceName,
      description: newServiceDesc,
      category: newServiceCategory,
      bufferMin: newServiceBuffer,
      priceMap: { ...newServicePrices },
      durationMin: { ...newServiceDurations },
      shampooYieldMl: standardShampooYield
    };

    onAddService?.(newService);

    // Reset Form
    setNewServiceName('');
    setNewServiceDesc('');
    setNewServiceCategory('baño');
    setNewServiceBuffer(15);
    setNewServicePrices({
      pequeño: 20000,
      mediano: 30000,
      grande: 40000,
      gigante: 50000,
    });
    setNewServiceDurations({
      pequeño: 45,
      mediano: 60,
      grande: 90,
      gigante: 120,
    });
    setShowAddForm(false);
  };

  return (
    <div id="admin-services-catalog" className="space-y-6 animate-fade-in text-left">
      
      {/* Catalog Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-50 border border-slate-200 p-5 rounded-3xl">
        <div>
          <h2 className="text-xl font-sans font-bold text-gray-900 flex items-center gap-2">
            🧾 Catálogo Inteligente de Servicios Premium
          </h2>
          <p className="text-xs text-gray-500 mt-1">Lógica dinámica de tarifas basada en peso y manto para garantizar la máxima rentabilidad.</p>
        </div>
        <button
          id="btn-trigger-add-service-form"
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm ${
            showAddForm 
              ? 'bg-slate-200 text-slate-800 hover:bg-slate-350' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
          }`}
        >
          {showAddForm ? (
            <>
              <X className="h-4 w-4" /> Cerrar Formulario
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Sumar Nuevo Servicio
            </>
          )}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddServiceSubmit} className="bg-white border-2 border-indigo-100 p-6 rounded-3xl shadow-md space-y-5 animate-fade-in text-left">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-black text-indigo-950 flex items-center gap-2 uppercase tracking-wide">
              🧪 Registrar Nuevo Servicio en Catálogo
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Define las tarifas y duraciones de tu tratamiento base para cada segmento de tamaño de mascota.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nombre / Tipo de Servicio</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Baño Orgánico Premium o Deslanado de Mudas"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-650 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Descripción del Servicio</label>
                <textarea
                  required
                  placeholder="Ej. Bañoterapia con aloe vera, masajes hidratantes..."
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-650 rounded-xl px-3 py-2 text-xs text-slate-705 min-h-[75px]"
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Clasificación de Servicio</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-650 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  value={newServiceCategory}
                  onChange={(e) => setNewServiceCategory(e.target.value as ServiceCategory)}
                >
                  <option value="baño">🧴 Baño Spa</option>
                  <option value="corta">✂️ Corte & Estilo</option>
                  <option value="grooming_completo">🌟 Grooming Premium</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Buffer Técnico (minutos)</label>
                <input
                  type="number"
                  min="0"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-650 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                  value={newServiceBuffer}
                  onChange={(e) => setNewServiceBuffer(parseInt(e.target.value) || 0)}
                />
                <p className="text-[9px] text-slate-400 mt-1">Tiempo entre citas para desinfección.</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <h4 className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider mb-2">Matriz de Tarifas y Duraciones por Tamaño</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {(['pequeño', 'mediano', 'grande', 'gigante'] as DogSize[]).map((size) => {
                return (
                  <div key={size} className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <span className="text-[9px] font-mono font-black text-indigo-700 uppercase tracking-widest block mb-2">{size}</span>
                    <div className="space-y-2 text-[10px]">
                      <div>
                        <span className="text-slate-405 font-semibold">Precio ($):</span>
                        <input
                          type="number"
                          min="0"
                          required
                          className="w-full bg-white border border-slate-200 focus:ring-2 focus:ring-indigo-200 rounded-lg px-2 py-1 mt-0.5 text-xs font-bold font-sans"
                          value={newServicePrices[size]}
                          onChange={(e) => setNewServicePrices({ ...newServicePrices, [size]: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <span className="text-slate-405 font-semibold">Duración (min):</span>
                        <input
                          type="number"
                          min="1"
                          required
                          className="w-full bg-white border border-slate-200 focus:ring-2 focus:ring-indigo-200 rounded-lg px-2 py-1 mt-0.5 text-xs font-bold font-mono"
                          value={newServiceDurations[size]}
                          onChange={(e) => setNewServiceDurations({ ...newServiceDurations, [size]: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-indigo-150"
            >
              <Plus className="h-4 w-4" /> Registrar Servicio Base
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Services mapping setup - 2 Columns */}
        <div className="xl:col-span-2 space-y-4">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Tratamientos Spa Principales</h3>

          {services.map((s) => {
            const isEditing = editingServiceId === s.id;
            return (
              <div key={s.id} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
                
                <div className="flex justify-between items-start border-b border-slate-150 pb-3">
                  <div className="flex-1 mr-4">
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Nombre / Tipo de Servicio</label>
                            <input
                              type="text"
                              className="w-full bg-slate-50 border border-slate-250 focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Categoría</label>
                            <select
                              className="w-full bg-slate-50 border border-slate-250 focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value as ServiceCategory)}
                            >
                              <option value="baño">🧴 Baño Spa</option>
                              <option value="corta">✂️ Corte & Estilo</option>
                              <option value="grooming_completo">🌟 Grooming Premium</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Descripción del Servicio</label>
                          <textarea
                            className="w-full bg-slate-50 border border-slate-250 focus:bg-white focus:ring-2 focus:ring-indigo-100 rounded-xl px-3 py-1.5 text-xs text-slate-700 min-h-[60px]"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-display font-black text-sm text-slate-900">{s.name}</h4>
                          <span className="text-[9px] font-mono uppercase bg-slate-100 border border-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded-md">
                            {s.category === 'baño' ? '🧴 Baño Spa' : s.category === 'corta' ? '✂️ Corte' : '🌟 Grooming'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{s.description}</p>
                      </>
                    )}
                  </div>

                  {!isEditing ? (
                    <div className="flex gap-2 items-center">
                      <button
                        id={`delete-service-btn-${s.id}`}
                        onClick={() => {
                          if (window.confirm(`¿Estás seguro de que deseas eliminar el servicio "${s.name}"?`)) {
                            onDeleteService?.(s.id);
                          }
                        }}
                        className="p-2 border border-rose-200 rounded-xl hover:bg-rose-50 text-rose-600 transition-all cursor-pointer"
                        title="Eliminar Servicio"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button
                        id={`edit-service-btn-${s.id}`}
                        onClick={() => startEditing(s)}
                        className="px-3 py-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 transition-all text-slate-700 cursor-pointer"
                      >
                        <Edit className="h-3.5 w-3.5 text-indigo-600" /> Ajustar Tarifas
                      </button>
                    </div>
                  ) : (
                    <button
                      id={`save-service-btn-${s.id}`}
                      onClick={() => handleSavePrices(s.id)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-indigo-150"
                    >
                      <Save className="h-3.5 w-3.5" /> Guardar
                    </button>
                  )}
                </div>

                {/* Grid matrix of prices and durations */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(['pequeño', 'mediano', 'grande', 'gigante'] as DogSize[]).map((size) => {
                    return (
                      <div key={size} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-150 relative">
                        <span className="text-[9px] font-mono font-black text-indigo-700 uppercase tracking-widest block mb-2">{size}</span>
                        
                        {isEditing ? (
                          <div className="space-y-1.5 text-[10px]">
                            <div>
                              <span className="text-slate-400">Precio ($):</span>
                              <input
                                id={`edit-price-${s.id}-${size}`}
                                type="number"
                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 mt-0.5 text-xs font-bold font-sans"
                                value={editPrices[size]}
                                onChange={(e) => setEditPrices({ ...editPrices, [size]: parseInt(e.target.value) || 0 })}
                              />
                            </div>
                            <div>
                              <span className="text-slate-400">Duración (min):</span>
                              <input
                                id={`edit-duration-${s.id}-${size}`}
                                type="number"
                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 mt-0.5 text-xs font-bold font-mono"
                                value={editDurations[size]}
                                onChange={(e) => setEditDurations({ ...editDurations, [size]: parseInt(e.target.value) || 0 })}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="text-lg font-sans font-black text-slate-900 block">${s.priceMap[size].toLocaleString('es-CL')}</span>
                            <span className="text-[10px] text-slate-500 font-mono block">Duración: {s.durationMin[size]} min</span>
                            <span className="text-[9px] text-indigo-600 font-bold block">Consumo Shampoo: {s.shampooYieldMl[size]} ml</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Buffer parameters editing */}
                <div className="bg-emerald-50/40 border border-emerald-150 p-4 rounded-2xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-emerald-950">Buffer Técnico Post-Servicio:</span>
                    <p className="text-slate-500 text-[10px]">Limpieza del instrumental o desinfección de cabina.</p>
                  </div>
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        id={`edit-buffer-${s.id}`}
                        type="number"
                        className="w-16 bg-white border border-slate-250 rounded-lg px-2 py-1 font-bold text-center text-xs"
                        value={editBuffer}
                        onChange={(e) => setEditBuffer(parseInt(e.target.value) || 15)}
                      />
                      <span className="text-[11px] font-mono text-slate-600">min. de saneamiento</span>
                    </div>
                  ) : (
                    <span className="font-mono font-bold text-emerald-800 bg-emerald-100/70 px-3 py-1 rounded-lg border border-emerald-200">
                      {s.bufferMin} minutos de buffer inter-citas
                    </span>
                  )}
                </div>

              </div>
            );
          })}
        </div>

        {/* Extras Add-ons Right columns listing */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <BadgePercent className="h-4 w-4 text-emerald-600" /> Extras & Adicionales Catálogo
            </h3>
            <button
              id="btn-toggle-add-extra-form"
              type="button"
              onClick={() => setShowAddExtraForm(!showAddExtraForm)}
              className="text-[10px] font-black uppercase text-indigo-600 hover:text-indigo-850 flex items-center gap-1 cursor-pointer transition-all border border-indigo-100 bg-indigo-50/50 px-2.5 py-1 rounded-lg"
            >
              {showAddExtraForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
              {showAddExtraForm ? 'Cerrar' : 'Sumar Extra'}
            </button>
          </div>

          {showAddExtraForm && (
            <form onSubmit={handleAddExtraSubmit} className="bg-slate-50 border border-slate-200 p-4 rounded-3xl space-y-3 animate-fade-in text-xs text-left">
              <div className="border-b border-slate-150 pb-1">
                <span className="font-bold text-slate-800">🧪 Registrar Nuevo Adicional</span>
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Nombre del Extra</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Limpieza de Oídos Premium"
                    className="w-full bg-white border border-slate-250 focus:ring-2 focus:ring-indigo-100 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800"
                    value={newExtraName}
                    onChange={(e) => setNewExtraName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Descripción</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Tratamiento con loción antiséptica..."
                    className="w-full bg-white border border-slate-250 focus:ring-2 focus:ring-indigo-100 rounded-lg px-2.5 py-1.5 text-xs text-slate-700"
                    value={newExtraDesc}
                    onChange={(e) => setNewExtraDesc(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Precio ($)</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full bg-white border border-slate-250 focus:ring-2 focus:ring-indigo-100 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                      value={newExtraPrice}
                      onChange={(e) => setNewExtraPrice(parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Duración (min)</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full bg-white border border-slate-250 focus:ring-2 focus:ring-indigo-100 rounded-lg px-2.5 py-1.5 text-xs font-bold font-mono"
                      value={newExtraDuration}
                      onChange={(e) => setNewExtraDuration(parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-1.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExtraForm(false)}
                  className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-100 rounded-lg text-[10px] font-bold text-slate-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Registrar Extra
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Servicios que incrementan el ticket promedio y prolongan la estadía canina.
            </p>

            <div className="divide-y divide-slate-100">
              {extras.map((ex) => {
                const isEditingExtra = editingExtraId === ex.id;
                return (
                  <div key={ex.id} className="py-3.5 space-y-2 text-xs">
                    {isEditingExtra ? (
                      <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl space-y-2.5 text-left">
                        <div className="space-y-2">
                          <div>
                            <label className="text-[8px] font-bold text-slate-400 uppercase block mb-0.5">Nombre</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800"
                              value={editExtraName}
                              onChange={(e) => setEditExtraName(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="text-[8px] font-bold text-slate-400 uppercase block mb-0.5">Descripción</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700"
                              value={editExtraDesc}
                              onChange={(e) => setEditExtraDesc(e.target.value)}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[8px] font-bold text-slate-400 uppercase block mb-0.5">Precio ($)</label>
                              <input
                                type="number"
                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold"
                                value={editExtraPrice}
                                onChange={(e) => setEditExtraPrice(parseInt(e.target.value) || 0)}
                              />
                            </div>
                            <div>
                              <label className="text-[8px] font-bold text-slate-400 uppercase block mb-0.5">Duración (min)</label>
                              <input
                                type="number"
                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold font-mono"
                                value={editExtraDuration}
                                onChange={(e) => setEditExtraDuration(parseInt(e.target.value) || 0)}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end gap-1 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingExtraId(null)}
                            className="px-2 py-1 border border-slate-200 rounded-md text-[10px] text-slate-600 hover:bg-white cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveExtra(ex.id)}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Save className="h-3 w-3" /> Guardar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-start gap-2 text-left">
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 truncate" title={ex.name}>{ex.name}</p>
                          <p className="text-[10px] text-slate-400 line-clamp-2" title={ex.description}>{ex.description}</p>
                          <span className="text-[9px] text-[#4f46e5] font-mono font-bold block mt-0.5">+{ex.durationMin} min. de ejecución</span>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 text-[11px]">
                            +${ex.price.toLocaleString('es-CL')}
                          </span>
                          <div className="flex gap-1">
                            <button
                              id={`edit-extra-btn-${ex.id}`}
                              onClick={() => startEditingExtra(ex)}
                              className="p-1 border border-slate-205 hover:bg-slate-50 text-slate-600 rounded transition-all cursor-pointer"
                              title="Editar Adicional"
                            >
                              <Edit className="h-2.5 w-2.5 text-indigo-600" />
                            </button>
                            <button
                              id={`delete-extra-btn-${ex.id}`}
                              onClick={() => {
                                if (window.confirm(`¿Estás seguro de que deseas eliminar el adicional "${ex.name}"?`)) {
                                  onDeleteExtra?.(ex.id);
                                }
                              }}
                              className="p-1 border border-rose-200 hover:bg-rose-50 text-rose-600 rounded transition-all cursor-pointer"
                              title="Eliminar Adicional"
                            >
                              <Trash2 className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 text-[10px] text-slate-500 leading-relaxed font-sans text-left">
              📢 <b>Consejo de Rentabilidad:</b> Los extras son 100% compatibles con cualquier tamaño y el shampoo requerido ya está absorbido por la calibración principal del servicio base.
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
