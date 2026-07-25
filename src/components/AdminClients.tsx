/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Client, Pet, Appointment, DogSize, HairType, MonitoringRecord } from '../types';
import { Users, Plus, ShieldAlert, Heart, Calendar, Search, Trash2, Milestone, ClipboardList, Clock, CheckCircle, UserPlus, FileText } from 'lucide-react';

interface AdminClientsProps {
  clients: Client[];
  appointments: Appointment[];
  onAddPetToClient: (clientId: string, pet: Pet) => void;
  onModifyPetAlerts: (clientId: string, petId: string, alerts: string[]) => void;
  onAddClientWithPet?: (client: Client) => void;
  onAddMonitoringRecord?: (clientId: string, petId: string, record: MonitoringRecord) => void;
  onUpdateClient?: (clientId: string, updatedData: { name: string; phone: string; email: string }) => void;
  onUpdatePet?: (clientId: string, petId: string, updatedPet: Pet) => void;
}

export default function AdminClients({
  clients,
  appointments,
  onAddPetToClient,
  onModifyPetAlerts,
  onAddClientWithPet,
  onAddMonitoringRecord,
  onUpdateClient,
  onUpdatePet
}: AdminClientsProps) {

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(clients[0]?.id || null);

  // Client Edit Form States
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [editClientName, setEditClientName] = useState('');
  const [editClientPhone, setEditClientPhone] = useState('');
  const [editClientEmail, setEditClientEmail] = useState('');

  // Pet Edit States
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [editPetName, setEditPetName] = useState('');
  const [editPetBreed, setEditPetBreed] = useState('');
  const [editPetWeight, setEditPetWeight] = useState<number | string>(5);
  const [editPetHairType, setEditPetHairType] = useState<HairType>('corto');
  const [editPetAlerts, setEditPetAlerts] = useState('');
  const [editPetNotes, setEditPetNotes] = useState('');
  const [editPetSpecies, setEditPetSpecies] = useState<'perro' | 'gato'>('perro');
  const [editPetBirthDate, setEditPetBirthDate] = useState('');

  // Species state for new forms
  const [newClientPetSpecies, setNewClientPetSpecies] = useState<'perro' | 'gato'>('perro');
  const [newPetSpecies, setNewPetSpecies] = useState<'perro' | 'gato'>('perro');

  // New Client + Pet Form State
  const [showAddClientForm, setShowAddClientForm] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPetName, setNewClientPetName] = useState('');
  const [newClientPetBreed, setNewClientPetBreed] = useState('');
  const [newClientPetWeight, setNewClientPetWeight] = useState<number | string>(8);
  const [newClientPetHairType, setNewClientPetHairType] = useState<HairType>('corto');
  const [newClientPetNotes, setNewClientPetNotes] = useState('');
  const [newClientPetAlert, setNewClientPetAlert] = useState('');
  const [newClientPetBirthDate, setNewClientPetBirthDate] = useState('');

  // New Pet Form State
  const [showAddPetForm, setShowAddPetForm] = useState(false);
  const [newPetName, setNewPetName] = useState('');
  const [newPetBreed, setNewPetBreed] = useState('');
  const [newPetWeight, setNewPetWeight] = useState<number | string>(8);
  const [newPetHairType, setNewPetHairType] = useState<HairType>('corto');
  const [newPetNotes, setNewPetNotes] = useState('');
  const [newPetAlert, setNewPetAlert] = useState('');
  const [newPetBirthDate, setNewPetBirthDate] = useState('');

  // Monitoring Follow-up (Seguimiento) Form State
  const [showMonitoringFormForPetId, setShowMonitoringFormForPetId] = useState<string | null>(null);
  const [monitoringType, setMonitoringType] = useState<'anterior' | 'posterior'>('anterior');
  const [monitoringNotes, setMonitoringNotes] = useState('');
  const [monitoringAuthor, setMonitoringAuthor] = useState('Carlos Pérez');

  // Search Filter
  const filteredClients = useMemo(() => {
    if (!searchQuery.trim()) return clients;
    const q = searchQuery.toLowerCase();
    return clients.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.phone.includes(q) || 
      c.pets.some(p => p.name.toLowerCase().includes(q) || p.breed.toLowerCase().includes(q))
    );
  }, [clients, searchQuery]);

  // Selected client details
  const selectedClient = useMemo(() => {
    return clients.find(c => c.id === selectedClientId) || clients[0];
  }, [clients, selectedClientId]);

  // Handle adding pet
  const handleCreatePet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !newPetName || !newPetBreed) return;

    // derive size
    let size: DogSize = 'mediano';
    const wBytes = Number(newPetWeight) || 0;
    if (wBytes <= 6) size = 'pequeño';
    else if (wBytes <= 15) size = 'mediano';
    else if (wBytes <= 30) size = 'grande';
    else size = 'gigante';

    const petId = 'p_add_' + Math.random().toString(36).substr(2, 5);
    const newPet: Pet = {
      id: petId,
      name: newPetName,
      breed: newPetBreed,
      size,
      hairType: newPetHairType,
      weight: Number(newPetWeight),
      behaviorAlerts: newPetAlert ? [newPetAlert] : [],
      notes: newPetNotes,
      ownerId: selectedClientId,
      species: newPetSpecies,
      birthDate: newPetBirthDate || undefined
    };

    onAddPetToClient(selectedClientId, newPet);

    // reset fields
    setNewPetName('');
    setNewPetBreed('');
    setNewPetNotes('');
    setNewPetAlert('');
    setNewPetSpecies('perro');
    setNewPetBirthDate('');
    setShowAddPetForm(false);
  };

  // Handle adding brand new Client with their first Pet
  const handleCreateClientWithPetForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientPhone || !newClientPetName || !newClientPetBreed) return;

    const clientId = 'c_add_' + Math.random().toString(36).substr(2, 5);
    const petId = 'p_add_' + Math.random().toString(36).substr(2, 5);

    let size: DogSize = 'mediano';
    const wBytes = Number(newClientPetWeight) || 0;
    if (wBytes <= 6) size = 'pequeño';
    else if (wBytes <= 15) size = 'mediano';
    else if (wBytes <= 30) size = 'grande';
    else size = 'gigante';

    const firstPet: Pet = {
      id: petId,
      name: newClientPetName,
      breed: newClientPetBreed,
      size,
      hairType: newClientPetHairType,
      weight: Number(newClientPetWeight),
      behaviorAlerts: newClientPetAlert ? [newClientPetAlert] : [],
      notes: newClientPetNotes,
      ownerId: clientId,
      monitoringRecords: [],
      species: newClientPetSpecies,
      birthDate: newClientPetBirthDate || undefined
    };

    const newClient: Client = {
      id: clientId,
      name: newClientName,
      phone: newClientPhone,
      email: newClientEmail || `${newClientName.toLowerCase().replace(/\s/g, '')}@example.com`,
      pets: [firstPet]
    };

    onAddClientWithPet?.(newClient);
    setSelectedClientId(clientId);

    // reset fields
    setNewClientName('');
    setNewClientPhone('');
    setNewClientEmail('');
    setNewClientPetName('');
    setNewClientPetBreed('');
    setNewClientPetWeight(8);
    setNewClientPetNotes('');
    setNewClientPetAlert('');
    setNewClientPetSpecies('perro');
    setNewClientPetBirthDate('');
    setShowAddClientForm(false);
  };

  const handleSaveClientEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !onUpdateClient) return;
    onUpdateClient(selectedClientId, {
      name: editClientName,
      phone: editClientPhone,
      email: editClientEmail
    });
    setIsEditingClient(false);
  };

  const handleSavePetEdit = (e: React.FormEvent, petId: string) => {
    e.preventDefault();
    if (!selectedClientId || !onUpdatePet) return;
    
    // derive size
    let pSize: DogSize = 'mediano';
    const wBytes = Number(editPetWeight) || 0;
    if (wBytes <= 6) pSize = 'pequeño';
    else if (wBytes <= 15) pSize = 'mediano';
    else if (wBytes <= 30) pSize = 'grande';
    else pSize = 'gigante';

    const alertsArr = editPetAlerts
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const originalPet = selectedClient.pets.find(p => p.id === petId);

    const updated: Pet = {
      ...originalPet,
      id: petId,
      name: editPetName,
      breed: editPetBreed,
      size: pSize,
      hairType: editPetHairType,
      weight: Number(editPetWeight),
      behaviorAlerts: alertsArr,
      notes: editPetNotes,
      species: editPetSpecies,
      ownerId: selectedClientId,
      birthDate: editPetBirthDate || undefined
    };

    onUpdatePet(selectedClientId, petId, updated);
    setEditingPetId(null);
  };

  // Handle adding a pre/post monitoring record for a pet
  const handleCreateMonitoringRecord = (e: React.FormEvent, petId: string) => {
    e.preventDefault();
    if (!monitoringNotes || !selectedClientId) return;

    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const record: MonitoringRecord = {
      id: 'mr_' + Math.random().toString(36).substr(2, 5),
      date: localDate,
      type: monitoringType,
      notes: monitoringNotes,
      author: monitoringAuthor
    };

    onAddMonitoringRecord?.(selectedClientId, petId, record);

    // Reset notes and form toggle
    setMonitoringNotes('');
    setShowMonitoringFormForPetId(null);
  };

  return (
    <div id="admin-clients-component" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      
      {/* LEFT COLUMN: Client directory index list */}
      <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        
        {/* Search header bar */}
        <div className="space-y-3">
          <div className="flex justify-between items-center gap-1.5 flex-wrap">
            <h3 className="text-xs font-display font-black text-slate-400 uppercase tracking-widest">Directorio de Clientes</h3>
            <button
              id="btn-trigger-addclient"
              type="button"
              onClick={() => {
                setShowAddClientForm(true);
                setShowAddPetForm(false);
                setSelectedClientId(null);
              }}
              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/50 text-indigo-700 font-extrabold text-[10px] rounded-lg cursor-pointer transition-all flex items-center gap-1"
            >
              <UserPlus className="h-3 w-3" /> + Cliente & Mascota
            </button>
          </div>
          <div className="relative text-xs">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="clients-search-input"
              type="text"
              placeholder="Buscar dueño, raza o mascota..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all text-xs text-slate-800"
            />
          </div>
        </div>

        {/* Clients cards index */}
        <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
          {filteredClients.map((c) => {
            const isSelected = !showAddClientForm && selectedClientId === c.id;
            return (
              <div
                id={`client-list-item-${c.id}`}
                key={c.id}
                onClick={() => {
                  setSelectedClientId(c.id);
                  setShowAddPetForm(false);
                  setShowAddClientForm(false);
                }}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                  isSelected 
                    ? 'border-indigo-600 bg-indigo-50/45 ring-1 ring-indigo-500/10' 
                    : 'border-slate-100 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-display font-black text-xs text-slate-900">{c.name}</h4>
                  <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200/50 px-1.5 py-0.5 rounded-md">
                    {c.pets.length} {c.pets.length === 1 ? 'Mascota' : 'Mascotas'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-mono">{c.phone} • {c.email}</p>
                
                {/* Pets quick chips */}
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {c.pets.map(p => (
                    <span key={p.id} className="text-[9px] font-bold bg-white text-slate-650 px-2.5 py-0.5 rounded-lg border border-slate-200/70 inline-flex items-center gap-1">
                      {p.species === 'gato' ? '🐱' : '🐶'} {p.name} <span className="text-[8px] text-slate-400 font-normal">({p.breed})</span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}

          {filteredClients.length === 0 && (
            <p className="text-center py-8 text-xs text-slate-400">No se encontraron clientes.</p>
          )}
        </div>

      </div>

      {/* RIGHT COLUMN: Specific customer file sheet & linked pets list */}
      <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs min-h-[400px]">
        
        {showAddClientForm ? (
          /* ENVIRONMENT TO CREATE NEW CLIENT WITH THEIR FIRST PET */
          <form onSubmit={handleCreateClientWithPetForm} className="space-y-6 animate-fade-in text-xs">
            <div className="border-b border-slate-150 pb-4 flex justify-between items-center text-left">
              <div>
                <h3 className="text-base font-display font-black text-slate-900">✨ Registrar Nuevo Cliente y Mascota</h3>
                <p className="text-xs text-slate-400 mt-1">Ingresa el contacto del dueño y su primera mascota para la base de datos.</p>
              </div>
              <button 
                type="button" 
                onClick={() => {
                  setShowAddClientForm(false);
                  setSelectedClientId(clients[0]?.id || null);
                }} 
                className="text-slate-400 hover:text-slate-700 text-lg font-bold"
              >
                ×
              </button>
            </div>

            {/* Client Section */}
            <div className="space-y-3 text-left">
              <h4 className="text-[10px] font-mono font-black text-indigo-700 uppercase tracking-widest">1. Información de Contacto del Dueño</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nombre Completo *</label>
                  <input
                    id="newclient-name"
                    type="text"
                    required
                    placeholder="Ej: Laura Méndez"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Celular / WhatsApp *</label>
                  <input
                    id="newclient-phone"
                    type="text"
                    required
                    placeholder="Ej: +56 9 1234 5678"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Correo Electrónico</label>
                  <input
                    id="newclient-email"
                    type="email"
                    placeholder="Ej: laura.mendez@gmail.com"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
              </div>
            </div>

            {/* Pet Section */}
            <div className="space-y-3 pt-2 text-left">
              <h4 className="text-[10px] font-mono font-black text-indigo-700 uppercase tracking-widest">2. Ficha Básica de la Mascota</h4>
              
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Especie *</label>
                  <select
                    id="newclient-petspecies"
                    value={newClientPetSpecies}
                    onChange={(e) => setNewClientPetSpecies(e.target.value as 'perro' | 'gato')}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans font-bold"
                  >
                    <option value="perro">🐶 Perro</option>
                    <option value="gato">🐱 Gato</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nombre Mascota *</label>
                  <input
                    id="newclient-petname"
                    type="text"
                    required
                    placeholder="Ej: Lucas"
                    value={newClientPetName}
                    onChange={(e) => setNewClientPetName(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    {newClientPetSpecies === 'perro' ? 'Raza *' : 'Raza Felina *'}
                  </label>
                  <input
                    id="newclient-petbreed"
                    type="text"
                    required
                    placeholder={newClientPetSpecies === 'perro' ? "Ej: Jack Russell" : "Ej: Siamés, Persa"}
                    value={newClientPetBreed}
                    onChange={(e) => setNewClientPetBreed(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Peso (kg)</label>
                  <input
                    id="newclient-petweight"
                    type="number"
                    required
                    min="1"
                    step="any"
                    placeholder="Ej: 8"
                    value={newClientPetWeight}
                    onChange={(e) => setNewClientPetWeight(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tipo de Pelo</label>
                  <select
                    id="newclient-pethair"
                    value={newClientPetHairType}
                    onChange={(e) => setNewClientPetHairType(e.target.value as HairType)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 focus:outline-none bg-slate-50/55"
                  >
                    <option value="corto">Manto Corto</option>
                    <option value="largo">Manto Largo</option>
                    <option value="rizado">Manto Rizado</option>
                    <option value="doble_capa">Doble Capa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Alertas Frecuentes</label>
                  <input
                    id="newclient-petalert"
                    type="text"
                    placeholder="Ej: Muerde cepillo"
                    value={newClientPetAlert}
                    onChange={(e) => setNewClientPetAlert(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">🍰 Fecha de Nacimiento / Cumpleaños</label>
                  <input
                    id="newclient-petbirthdate"
                    type="date"
                    value={newClientPetBirthDate}
                    onChange={(e) => setNewClientPetBirthDate(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Notas Médicas o Condiciones Especiales</label>
                  <textarea
                    id="newclient-petnotes"
                    rows={2}
                    placeholder="Alergias cutáneas, comportamiento con otros machos..."
                    value={newClientPetNotes}
                    onChange={(e) => setNewClientPetNotes(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 transition-all font-sans"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 text-left">
              <button
                type="button"
                onClick={() => {
                  setShowAddClientForm(false);
                  setSelectedClientId(clients[0]?.id || null);
                }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-extrabold text-xs rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                id="btn-save-newclient-withpet"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Guardar Cliente & Mascota 💾
              </button>
            </div>
          </form>
        ) : selectedClient ? (
          <div className="space-y-6">
            {/* Header info sheet */}
            <div className="border-b border-slate-150 pb-5 text-left">
              {isEditingClient ? (
                <form onSubmit={handleSaveClientEdit} className="bg-indigo-50/20 border border-indigo-150 p-4 rounded-3xl space-y-3.5 text-left animate-fade-in text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-[11px] text-indigo-950 font-mono uppercase">✏️ Editar Ficha del Cliente</span>
                    <button type="button" onClick={() => setIsEditingClient(false)} className="text-slate-400 hover:text-slate-700">✕</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nombre Completo</label>
                      <input
                        type="text"
                        value={editClientName}
                        onChange={(e) => setEditClientName(e.target.value)}
                        className="w-full border border-slate-250 rounded-xl px-3 py-2 bg-white text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Teléfono</label>
                      <input
                        type="text"
                        value={editClientPhone}
                        onChange={(e) => setEditClientPhone(e.target.value)}
                        className="w-full border border-slate-250 rounded-xl px-3 py-2 bg-white text-xs font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Correo Electrónico</label>
                      <input
                        type="email"
                        value={editClientEmail}
                        onChange={(e) => setEditClientEmail(e.target.value)}
                        className="w-full border border-slate-250 rounded-xl px-3 py-2 bg-white text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingClient(false)}
                      className="px-3 py-1.5 border border-slate-200 text-slate-650 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer"
                    >
                      Guardar Cambios 💾
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="text-left space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base font-display font-black text-slate-900">{selectedClient.name}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          setEditClientName(selectedClient.name);
                          setEditClientPhone(selectedClient.phone);
                          setEditClientEmail(selectedClient.email || '');
                          setIsEditingClient(true);
                        }}
                        className="text-[10px] font-bold text-indigo-750 bg-indigo-50 border border-indigo-200/55 px-2.5 py-0.5 rounded-lg cursor-pointer hover:bg-indigo-100/60 transition-all inline-flex items-center gap-1"
                      >
                        ✏️ Editar Cliente
                      </button>
                    </div>
                    <p className="text-xs text-slate-400">Dueño de cuenta registrada. Teléfono: <b className="text-slate-700 font-mono">{selectedClient.phone}</b> | Correo: <b className="text-slate-700">{selectedClient.email}</b></p>
                  </div>
                  
                  <button
                    id="btn-trigger-addpet"
                    onClick={() => {
                      setShowAddPetForm(!showAddPetForm);
                      setNewPetSpecies('perro');
                    }}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-indigo-150 shrink-0"
                  >
                    <Plus className="h-4 w-4" /> Registrar Mascota
                  </button>
                </div>
              )}
            </div>

            {/* ADAPTIVE NESTED FORM: ADD PET TO CUSTOMER */}
            {showAddPetForm && (
              <form onSubmit={handleCreatePet} className="bg-gray-50 p-5 rounded-3xl border border-gray-100 space-y-4 animate-slide-up text-xs text-left">
                <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                  <h4 className="font-bold text-gray-900">🐾 Registrar Mascota Adicional para {selectedClient.name}</h4>
                  <button type="button" onClick={() => setShowAddPetForm(false)} className="text-gray-400 hover:text-gray-800">×</button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-750 uppercase mb-1">Especie *</label>
                    <select
                      id="newpet-species-select"
                      value={newPetSpecies}
                      onChange={(e) => setNewPetSpecies(e.target.value as 'perro' | 'gato')}
                      className="w-full text-xs border border-gray-250 rounded-lg px-3 py-2 bg-white font-bold"
                    >
                      <option value="perro">🐶 Perro</option>
                      <option value="gato">🐱 Gato</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-755 uppercase mb-1">Nombre Mascota *</label>
                    <input
                      id="newpet-name-input"
                      type="text"
                      required
                      placeholder="Ej: Max"
                      value={newPetName}
                      onChange={(e) => setNewPetName(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white font-sans"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-755 uppercase mb-1">
                      {newPetSpecies === 'perro' ? 'Raza Canina *' : 'Raza Felina *'}
                    </label>
                    <input
                      id="newpet-breed-input"
                      type="text"
                      required
                      placeholder={newPetSpecies === 'perro' ? "Ej: Cocker Spaniel" : "Ej: Siamés"}
                      value={newPetBreed}
                      onChange={(e) => setNewPetBreed(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-750 uppercase mb-1">Peso (kg)</label>
                    <input
                      id="newpet-weight-input"
                      type="number"
                      required
                      min="1"
                      step="any"
                      placeholder="Ej: 12"
                      value={newPetWeight}
                      onChange={(e) => setNewPetWeight(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-750 uppercase mb-1">Manto / Pelo</label>
                    <select
                      id="newpet-hair-select"
                      value={newPetHairType}
                      onChange={(e) => setNewPetHairType(e.target.value as HairType)}
                      className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white"
                    >
                      <option value="corto">Manto Corto</option>
                      <option value="largo">Manto Largo</option>
                      <option value="rizado">Manto Rizado</option>
                      <option value="doble_capa">Doble Capa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-705 uppercase mb-1">Alertas (Ej: Secador)</label>
                    <input
                      id="newpet-alerts-input"
                      type="text"
                      placeholder="Nervioso con agua"
                      value={newPetAlert}
                      onChange={(e) => setNewPetAlert(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-750 uppercase mb-1">🍰 Cumpleaños</label>
                    <input
                      id="newpet-birthdate-input"
                      type="date"
                      value={newPetBirthDate}
                      onChange={(e) => setNewPetBirthDate(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-750 uppercase mb-1">Indicaciones / Alergias Mascota</label>
                    <textarea
                      id="newpet-notes-input"
                      rows={2}
                      placeholder="Escribe si sufre dermatitis o prefiere baño tibio..."
                      value={newPetNotes}
                      onChange={(e) => setNewPetNotes(e.target.value)}
                      className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white font-sans"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 text-left">
                  <button type="button" onClick={() => setShowAddPetForm(false)} className="px-3.5 py-1.5 border border-slate-200 text-slate-655 rounded-lg text-xs hover:bg-slate-50 cursor-pointer">Cancelar</button>
                  <button type="submit" id="btn-save-newpet-form" className="px-4 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-lg shadow-md transition-all cursor-pointer">
                    Guardar Mascota 💾
                  </button>
                </div>
              </form>
            )}

            {/* Pets inventory List */}
            <div className="space-y-4">
              <h4 className="text-xs font-display font-black text-slate-400 uppercase tracking-widest text-left">Mascotas Vinculadas ({selectedClient.pets.length})</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedClient.pets.map((p) => {
                  
                  // Filter historical appointments for this specific pet
                  const petHistory = appointments.filter(a => a.petId === p.id);
                  
                  return (
                    <div key={p.id} className="border border-slate-200 bg-slate-50 rounded-3xl p-5 space-y-3.5 shadow-xs hover:border-slate-350 transition-all text-left">
                      
                      {editingPetId === p.id ? (
                        <form onSubmit={(e) => handleSavePetEdit(e, p.id)} className="space-y-3 animate-fade-in text-xs text-left">
                          <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                            <span className="font-extrabold text-[10px] text-indigo-950 font-mono uppercase">✏️ Editar Mascota</span>
                            <button type="button" onClick={() => setEditingPetId(null)} className="text-slate-400 hover:text-slate-700">✕</button>
                          </div>
                          
                          <div className="space-y-2">
                            <div>
                              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Especie</label>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditPetSpecies('perro')}
                                  className={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                                    editPetSpecies === 'perro'
                                      ? 'bg-indigo-650 border-indigo-650 text-white'
                                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                                  }`}
                                >
                                  🐶 Perro
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditPetSpecies('gato')}
                                  className={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                                    editPetSpecies === 'gato'
                                      ? 'bg-indigo-650 border-indigo-650 text-white'
                                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                                  }`}
                                >
                                  🐱 Gato
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Nombre *</label>
                                <input
                                  type="text"
                                  value={editPetName}
                                  onChange={(e) => setEditPetName(e.target.value)}
                                  className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Raza *</label>
                                <input
                                  type="text"
                                  value={editPetBreed}
                                  onChange={(e) => setEditPetBreed(e.target.value)}
                                  className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
                                  required
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Peso (kg) *</label>
                                <input
                                  type="number"
                                  step="any"
                                  value={editPetWeight}
                                  onChange={(e) => setEditPetWeight(e.target.value)}
                                  className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
                                  required
                                  min="1"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Tipo de Pelo</label>
                                <select
                                  value={editPetHairType}
                                  onChange={(e) => setEditPetHairType(e.target.value as HairType)}
                                  className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
                                >
                                  <option value="corto">Manto Corto</option>
                                  <option value="largo">Manto Largo</option>
                                  <option value="rizado">Manto Rizado</option>
                                  <option value="doble_capa">Doble Capa</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">🍰 Cumpleaños</label>
                                <input
                                  type="date"
                                  value={editPetBirthDate}
                                  onChange={(e) => setEditPetBirthDate(e.target.value)}
                                  className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Alertas (Separadas por comas)</label>
                                <input
                                  type="text"
                                  value={editPetAlerts}
                                  onChange={(e) => setEditPetAlerts(e.target.value)}
                                  placeholder="Piel sensible, Miedo secador"
                                  className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Indicaciones Especiales</label>
                              <textarea
                                value={editPetNotes}
                                onChange={(e) => setEditPetNotes(e.target.value)}
                                rows={2}
                                className="w-full text-xs border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2 text-xs pt-1">
                            <button
                              type="button"
                              onClick={() => setEditingPetId(null)}
                              className="px-3 py-1 border border-slate-200 rounded-lg text-slate-650 hover:bg-slate-100 cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-1 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer"
                            >
                              Guardar 💾
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          {/* Name Breed metrics */}
                          <div className="flex justify-between items-start">
                            <div>
                              <h5 className="font-display font-black text-sm text-slate-900 flex items-center gap-1.5 flex-wrap">
                                {p.species === 'gato' ? '🐱' : '🐶'} {p.name}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPetId(p.id);
                                    setEditPetSpecies(p.species || 'perro');
                                    setEditPetName(p.name);
                                    setEditPetBreed(p.breed);
                                    setEditPetWeight(p.weight);
                                    setEditPetHairType(p.hairType);
                                    setEditPetAlerts(p.behaviorAlerts.join(', '));
                                    setEditPetNotes(p.notes || '');
                                    setEditPetBirthDate(p.birthDate || '');
                                  }}
                                  className="text-[9px] font-bold text-indigo-700 bg-white hover:bg-indigo-50 border border-slate-200 shrink-0 rounded-md px-1.5 py-0.5 ml-1.5 cursor-pointer transition-all inline-flex items-center gap-0.5"
                                >
                                  ✏️ Editar
                                </button>
                              </h5>
                              <span className="text-[10px] text-slate-500 font-mono bg-white border border-slate-200 px-2.5 py-0.5 rounded-lg capitalize block mt-1.5 w-fit">
                                {p.breed} • {p.weight} kg
                              </span>
                              {p.birthDate && (
                                <span className="text-[10px] text-pink-700 font-mono font-bold bg-pink-50 border border-pink-200 px-2.5 py-0.5 rounded-lg mt-1 w-fit flex items-center gap-1">
                                  🎂 Cumple: {p.birthDate}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-mono font-bold uppercase text-indigo-750 bg-indigo-50/80 px-2 py-0.5 rounded-lg border border-indigo-200/50 flex shrink-0 h-fit">
                              {p.hairType}
                            </span>
                          </div>

                      {/* Warnings and alerts panel highlight */}
                      {p.behaviorAlerts.length > 0 ? (
                        <div className="bg-rose-50 border border-rose-200 p-2.5 rounded-2xl text-[10px] text-rose-900 space-y-1">
                          <p className="font-bold flex items-center gap-1">🚨 Alertas sobre su Conducta:</p>
                          <ul className="list-disc pl-4 space-y-0.5 text-rose-900">
                            {p.behaviorAlerts.map(a => (
                              <li key={a} className="font-bold">{a}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="text-[9px] text-indigo-600 font-bold bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded-lg inline-block">
                          ✓ Conducta estable catalogada
                        </p>
                      )}

                      {/* Notes / Clinical records details */}
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Indicaciones Particulares:</span>
                        <p className="text-[10px] text-slate-650 leading-relaxed mt-1 bg-white border border-slate-150 p-2.5 rounded-xl">{p.notes || 'Ninguna indicación registrada.'}</p>
                      </div>

                      {/* CONTROL DE SEGUIMIENTO (ANTERIOR Y POSTERIOR) */}
                      <div className="pt-3 border-t border-slate-200 space-y-2">
                        <div className="flex justify-between items-center gap-1">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <ClipboardList className="h-3.5 w-3.5 text-indigo-600" /> Bitácora de Seguimiento
                          </span>
                          <button
                            id={`btn-open-monitoring-${p.id}`}
                            type="button"
                            onClick={() => {
                              if (showMonitoringFormForPetId === p.id) {
                                setShowMonitoringFormForPetId(null);
                              } else {
                                setShowMonitoringFormForPetId(p.id);
                                setMonitoringNotes('');
                              }
                            }}
                            className="text-[9px] font-black text-indigo-700 bg-indigo-50 hover:bg-slate-100 border border-indigo-200/40 px-2 py-0.5 rounded-md cursor-pointer transition-all"
                          >
                            {showMonitoringFormForPetId === p.id ? '✕ Cerrar' : '+ Control'}
                          </button>
                        </div>

                        {/* Monitoring Log Submission Box */}
                        {showMonitoringFormForPetId === p.id && (
                          <form 
                            onSubmit={(e) => handleCreateMonitoringRecord(e, p.id)} 
                            className="bg-white p-3 rounded-2xl border border-indigo-200 space-y-2.5 animate-slide-up"
                          >
                            <span className="font-bold text-[9px] text-slate-700 uppercase tracking-wider block">Agregar Control de Seguimiento</span>
                            
                            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                              <div>
                                <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Tipo de Registro</label>
                                <select
                                  id={`select-monitoring-type-${p.id}`}
                                  value={monitoringType}
                                  onChange={(e) => setMonitoringType(e.target.value as 'anterior' | 'posterior')}
                                  className="w-full text-[10px] border border-slate-200 rounded-lg p-1 bg-slate-50 cursor-pointer font-bold"
                                >
                                  <option value="anterior">Anterior (Pre-Clasificación)</option>
                                  <option value="posterior">Posterior (Alta / Post-Lavado)</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Estilista Responsable</label>
                                <select
                                  id={`select-monitoring-author-${p.id}`}
                                  value={monitoringAuthor}
                                  onChange={(e) => setMonitoringAuthor(e.target.value)}
                                  className="w-full text-[10px] border border-slate-200 rounded-lg p-1 bg-slate-50 cursor-pointer font-sans"
                                >
                                  <option value="Carlos Pérez">Carlos Pérez</option>
                                  <option value="Andrea Soto">Andrea Soto</option>
                                  <option value="Mateo Rivas">Mateo Rivas</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Notas Críticas del Control *</label>
                              <textarea
                                id={`textarea-monitoring-notes-${p.id}`}
                                required
                                rows={2}
                                placeholder={monitoringType === 'anterior' 
                                  ? "Registra heridas previas, nudos rebeldes, estrés de llegada..." 
                                  : "Fórmula de shampoo recomendada, corte realizado, comportamiento..."
                                }
                                value={monitoringNotes}
                                onChange={(e) => setMonitoringNotes(e.target.value)}
                                className="w-full text-[10px] border border-slate-200 rounded-lg p-2 bg-slate-50/50 font-sans"
                              />
                            </div>

                            <button
                              id={`btn-save-monitoring-${p.id}`}
                              type="submit"
                              className="w-full py-1 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg transition-all cursor-pointer shadow-sm"
                            >
                              Guardar Evolución de Seguimiento 💾
                            </button>
                          </form>
                        )}

                        {/* Stored pre/post notes cards */}
                        <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                          {(p.monitoringRecords && p.monitoringRecords.length > 0) ? (
                            p.monitoringRecords.map((rec) => {
                              const isAnterior = rec.type === 'anterior';
                              return (
                                <div key={rec.id} className="text-[10px] bg-white border border-slate-200 p-2.5 rounded-2xl relative shadow-2xs space-y-1">
                                  <div className="flex justify-between items-center text-[8.5px]">
                                    <span className={`font-black uppercase px-2 py-0.5 rounded-lg flex items-center gap-0.5 ${
                                      isAnterior 
                                        ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    }`}>
                                      {isAnterior ? <Clock className="h-2.5 w-2.5" /> : <CheckCircle className="h-2.5 w-2.5" />}
                                      {isAnterior ? 'Anterior (Pre)' : 'Posterior (Post)'}
                                    </span>
                                    <span className="text-slate-400 font-mono font-bold">{rec.date}</span>
                                  </div>
                                  <p className="text-slate-700 text-[10.5px] leading-normal font-sans italic bg-slate-50 p-2 rounded-xl">
                                    "{rec.notes}"
                                  </p>
                                  <p className="text-[9px] text-right text-slate-400 font-bold">— {rec.author}</p>
                                </div>
                              );
                            })
                          ) : (
                            <p className="text-[9.5px] text-slate-400 italic bg-white p-2 text-center rounded-xl border border-slate-150">
                              Sin registros de Bitácora (Anterior/Posterior).
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Small inline booking list log history */}
                      <div className="pt-2 border-t border-slate-200">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Historial Clínico de Visitas ({petHistory.length}):</span>
                        {petHistory.length === 0 ? (
                          <p className="text-[9px] text-slate-400">Sin visitas registradas.</p>
                        ) : (
                          <div className="space-y-1 max-h-[100px] overflow-y-auto pr-1">
                            {petHistory.map(h => (
                              <div key={h.id} className="text-[10px] flex justify-between items-center text-slate-650 bg-white p-2 rounded-lg border border-slate-200">
                                <span className="font-mono">{h.date} - {h.time}</span>
                                <span className={`font-bold uppercase text-[8px] px-2 py-0.5 rounded-md ${
                                  h.status === 'completada' ? 'bg-emerald-100 text-emerald-800' :
                                  h.status === 'confirmada' ? 'bg-indigo-150 text-indigo-850' : 'bg-amber-100 text-amber-800'
                                }`}>{h.status}</span>
                                <span className="font-mono text-slate-900 font-bold">${h.price.toLocaleString('es-CL')}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                        </>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>

          </div>
        ) : (
          <p className="text-center py-12 text-gray-400 text-xs">Selecciona un cliente del directorio o haz clic en "+ Cliente & Perro" para registrar uno nuevo.</p>
        )}

      </div>

    </div>
  );
}
