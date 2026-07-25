/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SpaBranding } from '../types';
import { Store, Phone, Mail, MapPin, Globe, Instagram, Facebook, Palette, Save, RefreshCw, Sparkles, Smartphone, Check, ShieldAlert, Key, ShoppingBag, ShieldCheck, AlertTriangle } from 'lucide-react';

interface AdminBrandingProps {
  branding: SpaBranding;
  onUpdateBranding: (newBranding: SpaBranding) => void;
}

export default function AdminBranding({ branding, onUpdateBranding }: AdminBrandingProps) {
  const [name, setName] = useState(branding.name);
  const [tagline, setTagline] = useState(branding.tagline);
  const [phone, setPhone] = useState(branding.phone);
  const [email, setEmail] = useState(branding.email);
  const [address, setAddress] = useState(branding.address);
  const [website, setWebsite] = useState(branding.website);
  const [instagram, setInstagram] = useState(branding.instagram || '');
  const [facebook, setFacebook] = useState(branding.facebook || '');
  const [primaryColor, setPrimaryColor] = useState(branding.primaryColor || 'indigo');

  // Licensing and Shampoo dynamic status
  const [isSubscriptionActive, setIsSubscriptionActive] = useState(branding.isSubscriptionActive !== false);
  const [shampooLicenseKey, setShampooLicenseKey] = useState(branding.shampooLicenseKey || 'SHAMPOO-PREMIUM-KIT-2026');
  const [licenseExpirationDate, setLicenseExpirationDate] = useState(branding.licenseExpirationDate || '2026-08-30');
  const [shampooBottlesCount, setShampooBottlesCount] = useState(branding.shampooBottlesCount !== undefined ? branding.shampooBottlesCount : 8);

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activationError, setActivationError] = useState('');
  const [activationSuccess, setActivationSuccess] = useState('');

  // Configured colors mapping to use safe Tailwind class templates
  const colors = [
    { id: 'indigo', label: 'Indigo Real', bg: 'bg-indigo-600', ring: 'ring-indigo-400' },
    { id: 'emerald', label: 'Verde Esmeralda', bg: 'bg-emerald-600', ring: 'ring-emerald-400' },
    { id: 'rose', label: 'Rosa Dulce', bg: 'bg-rose-600', ring: 'ring-rose-400' },
    { id: 'sky', label: 'Azul Cielo', bg: 'bg-sky-600', ring: 'ring-sky-400' },
    { id: 'violet', label: 'Violeta Místico', bg: 'bg-violet-600', ring: 'ring-violet-400' },
    { id: 'amber', label: 'Ámbar Cálido', bg: 'bg-amber-600', ring: 'ring-amber-400' },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SpaBranding = {
      name: name.trim() || 'TEK GROOM',
      tagline: tagline.trim() || 'Spa de Mascotas & Estética',
      phone: phone.trim() || '+56 9 8765 4321',
      email: email.trim() || 'recepcion@tekgroom.com',
      address: address.trim() || 'Av. Orompello 450, Local 3',
      website: website.trim() || 'tekgroom.com',
      instagram: instagram.trim() ? instagram.trim() : undefined,
      facebook: facebook.trim() ? facebook.trim() : undefined,
      primaryColor: primaryColor || 'indigo',
      isSubscriptionActive,
      shampooLicenseKey,
      licenseExpirationDate,
      shampooBottlesCount
    };
    onUpdateBranding(updated);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 4000);
  };

  const handleRestoreDefaults = () => {
    const def: SpaBranding = {
      name: 'TEK GROOM',
      tagline: 'Spa de Mascotas & Estética',
      phone: '+56 9 8765 4321',
      email: 'recepcion@tekgroom.com',
      address: 'Av. Orompello 450, Local 3',
      website: 'tekgroom.com',
      instagram: '@tekgroomspa',
      facebook: 'tekgroomspa',
      primaryColor: 'indigo',
      isSubscriptionActive: true,
      shampooLicenseKey: 'SHAMPOO-PREMIUM-KIT-2026',
      licenseExpirationDate: '2026-08-30',
      shampooBottlesCount: 8
    };
    setName(def.name);
    setTagline(def.tagline);
    setPhone(def.phone);
    setEmail(def.email);
    setAddress(def.address);
    setWebsite(def.website);
    setInstagram(def.instagram || '');
    setFacebook(def.facebook || '');
    setPrimaryColor(def.primaryColor || 'indigo');
    setIsSubscriptionActive(true);
    setShampooLicenseKey('SHAMPOO-PREMIUM-KIT-2026');
    setLicenseExpirationDate('2026-08-30');
    setShampooBottlesCount(8);
    
    onUpdateBranding(def);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  return (
    <div id="admin-branding-panel" className="space-y-6 animate-fade-in text-slate-800">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 text-left">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 flex items-center gap-2">
            🎨 Personalización de Marca y Multi-Socio
          </h2>
          <p className="text-xs text-slate-400 font-sans">
            Personaliza el nombre, colores, contacto y dirección del spa. Al entregar esta app como ayuda a diferentes spas, cada uno puede personalizar su propia marca de forma autónoma.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRestoreDefaults}
          className="px-3.5 py-2.5 border border-slate-200 hover:bg-slate-50 bg-white text-slate-650 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Restablecer "TEK GROOM"
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* FORM BLOCK */}
        <form onSubmit={handleSave} className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6 text-left">
          
          <div className="flex items-center gap-2 pb-3 border-b border-slate-150">
            <Store className="h-4.5 w-4.5 text-indigo-600" />
            <h3 className="text-xs font-display font-black text-slate-500 uppercase tracking-widest">Identidad Visual y Datos del Salón</h3>
          </div>

          <div className="space-y-5">
            {/* Row 1: Name and slogan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">🏷️ Nombre del Spa / Estética</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Patitas Felices Spa"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-sans font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">✨ Slogan o Tagline Comercial</label>
                <input
                  type="text"
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Ej: Estética & Cuidado con Amor"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-sans text-slate-700"
                />
              </div>
            </div>

            {/* Row 2: Phone & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                  <Phone className="h-3 w-3 text-slate-400" /> Celular WhatsApp de Contacto
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ej: +56 9 1234 5678"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-mono text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                  <Mail className="h-3 w-3 text-slate-400" /> Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ej: recepcion@mi-spa.com"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-mono text-slate-800"
                />
              </div>
            </div>

            {/* Row 3: Address & Website */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-slate-400" /> Dirección de la Sucursal
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: Calle Principal 123, Local A"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-sans text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                  <Globe className="h-3 w-3 text-slate-400" /> Sitio Web Oficial (Sin HTTPS)
                </label>
                <input
                  type="text"
                  required
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Ej: mi-spa.com"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-mono text-slate-800"
                />
              </div>
            </div>

            {/* Row 4: Instagram & Facebook */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                  <Instagram className="h-3 w-3 text-slate-400" /> Instagram (@usuario)
                </label>
                <input
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@pedigree_spa"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-sans text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                  <Facebook className="h-3 w-3 text-slate-400" /> Facebook (Fanpage o perfil)
                </label>
                <input
                  type="text"
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                  placeholder="pedigree.spa.facebook"
                  className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50/55 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-sans text-slate-700"
                />
              </div>
            </div>

            {/* Row 5: Palette Primary Accent */}
            <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl">
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-3 flex items-center gap-1">
                <Palette className="h-3.5 w-3.5 text-indigo-500" /> Paleta de Color de Acento (Tematización Dinámica)
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {colors.map((col) => {
                  const isSelected = primaryColor === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setPrimaryColor(col.id)}
                      className={`flex items-center gap-2 px-3 py-2 border rounded-xl text-left text-xs font-semibold cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-slate-400 bg-white ring-2 ring-slate-200 text-slate-900 shadow-xxs' 
                          : 'border-slate-200 hover:bg-white text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      <span className={`h-3.5 w-3.5 rounded-full shrink-0 ${col.bg} ${isSelected ? 'ring-2 ' + col.ring : ''}`} />
                      <span className="truncate">{col.label}</span>
                      {isSelected && <Check className="h-3 w-3 ml-auto text-slate-800" />}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-400 mt-2.5">
                *Nota: Al seleccionar el color de acento, el tema cromático se adaptará visualmente para reflejar la personalidad sobria o animada de cada spa.
              </p>
            </div>

            {/* B2B License and supply lock section */}
            <div className="bg-slate-900 text-white border border-slate-800 p-5 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 pb-2.5 border-b border-white/10 text-left">
                <ShieldAlert className="h-4.5 w-4.5 text-amber-400" />
                <div>
                  <h3 className="text-xs font-display font-black text-slate-100 uppercase tracking-widest">Módulo Anti-Churn: Control de Compra de Shampoo</h3>
                  <p className="text-[9.5px] text-slate-400">Restringe el acceso si el cliente no adquiere más insumos</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-left">
                <div className="flex items-center justify-between gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
                  <div>
                    <p className="font-bold text-slate-100">¿Estado de Licencia Activo?</p>
                    <p className="text-[9.5px] text-slate-400 leading-normal">Si se desactiva, la consola quedará bloqueada solicitando un nuevo lote de Shampoo.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={isSubscriptionActive}
                      onChange={(e) => setIsSubscriptionActive(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-indigo-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1">
                      <Key className="h-3 w-3" /> Token de Factura Despachada
                    </label>
                    <input
                      type="text"
                      value={shampooLicenseKey}
                      onChange={(e) => setShampooLicenseKey(e.target.value)}
                      placeholder="SHAMPOO_TEK_OK"
                      className="w-full text-xs border border-white/10 rounded-xl px-3 py-2 bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-mono text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1">
                      <ShoppingBag className="h-3 w-3" /> Botellas en Stock Estimado
                    </label>
                    <input
                      type="number"
                      value={shampooBottlesCount}
                      onChange={(e) => setShampooBottlesCount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                      className="w-full text-xs border border-white/10 rounded-xl px-3 py-2 bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-mono text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">📅 Fecha Límite de Renovación de Licencia</label>
                  <input
                    type="date"
                    value={licenseExpirationDate}
                    onChange={(e) => setLicenseExpirationDate(e.target.value)}
                    className="w-full text-xs border border-white/10 rounded-xl px-3 py-2 bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-400 font-mono text-slate-200"
                  />
                  <p className="text-[9px] text-slate-400 mt-1.5">
                    *Para simular el bloqueo por vencimiento, edita esta fecha en el pasado o simplemente desmarca el switch general de Licencia Activa.
                  </p>
                </div>

                {/* Validation Key Simulator Demo */}
                <div className="bg-gradient-to-r from-violet-950/40 to-indigo-950/40 border border-violet-800/30 p-3 rounded-xl space-y-1.5 text-[10.5px]">
                  <p className="font-bold text-slate-200 flex items-center gap-1">
                    🔑 Simulador de Reactivación del Cliente:
                  </p>
                  <p className="text-slate-400 leading-normal text-[9.5px]">
                    Si tu cliente recibe el código de lote con su nuevo shampoo, puede ingresarlo aquí. Intenta con la clave de demostración <b className="text-amber-300 font-mono">RECARGA-SHAMPOO-2026</b> para extender:
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <input
                      id="input_simulador_clave"
                      type="text"
                      placeholder="Ingresa clave RECARGA-SHAMPOO-2026"
                      className="flex-1 text-[10.5px] bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 font-mono text-white focus:outline-none placeholder:text-slate-500 uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = (document.getElementById('input_simulador_clave') as HTMLInputElement)?.value?.trim().toUpperCase();
                        if (val === 'RECARGA-SHAMPOO-2026') {
                          setIsSubscriptionActive(true);
                          setShampooLicenseKey('SHAMPOO-RELOADED-OK');
                          setLicenseExpirationDate('2026-12-31');
                          setShampooBottlesCount(12);
                          setActivationSuccess('¡Código válido! Se añadieron 12 botellas y vigencia extendida hasta el 31 de Diciembre.');
                          setActivationError('');
                          setTimeout(() => setActivationSuccess(''), 5000);
                        } else {
                          setActivationError('Código incorrecto. Usa "RECARGA-SHAMPOO-2026"');
                          setActivationSuccess('');
                        }
                      }}
                      className="px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-black transition-all text-[9.5px] cursor-pointer"
                    >
                      Validar
                    </button>
                  </div>
                  {activationSuccess && (
                     <p className="text-[9.5px] text-emerald-400 font-bold mt-1">✓ {activationSuccess}</p>
                  )}
                  {activationError && (
                     <p className="text-[9.5px] text-rose-400 font-bold mt-1">❌ {activationError}</p>
                  )}
                </div>

              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-150">
            <button
              type="submit"
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-md rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider shadow"
            >
              <Save className="h-4 w-4" /> Guardar Personalización de Marca
            </button>
          </div>

          {savedSuccess && (
            <div id="branding-saved-notice" className="bg-emerald-50 border border-emerald-100 px-4 py-3 rounded-2xl flex items-center gap-2 text-emerald-850 text-xs animate-pulse">
              <Check className="h-4 w-4 shrink-0 bg-emerald-500 text-white rounded-full p-0.5" />
              <span><b>¡Marca Guardada Exitosamente!</b> Todos los textos, enlaces dinámicos, plantillas de WhatsApp y correos ahora se generan con los datos de <b>{name}</b>.</span>
            </div>
          )}

        </form>

        {/* PREVIEW BLOCK */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 text-white rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4 text-left">
            
            <div className="flex justify-between items-center pb-3 border-b border-white/10">
              <div>
                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono">Simulador Tarjeta de Cliente</span>
                <p className="text-[10px] text-slate-400">Previsualiza cómo verá el usuario los correos y tiques</p>
              </div>
              <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
            </div>

            {/* Simulation of Ticket design */}
            <div className="bg-white/5 rounded-2xl p-4 border border-white/5 space-y-3.5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 h-24 w-24 bg-indigo-500/10 rounded-full blur-xl" />
              
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold tracking-tight text-lg shadow">
                  {name.substring(0,2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-display font-black leading-tight text-slate-100">{name}</h4>
                  <p className="text-[10px] text-slate-400 italic leading-none mt-1">"{tagline}"</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 text-[11px] space-y-2 text-slate-300">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3 text-slate-500" />
                  <span className="truncate">{address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3 w-3 text-slate-500" />
                  <span className="font-mono">{phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3 w-3 text-slate-500" />
                  <span className="font-mono">{email}</span>
                </div>
                <div className="flex items-center gap-2 text-indigo-400 font-bold">
                  <Globe className="h-3 w-3" />
                  <span className="font-mono">{website}</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-[10px] text-slate-400 leading-relaxed text-center">
                Esta tarjeta se adapta instantáneamente. Con esto, cada spa socio podrá descargar el tique de estética personalizado para enviar a sus propios clientes.
              </p>
            </div>
          </div>

          {/* Helper block */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-5 text-left text-xs text-indigo-950 space-y-2">
            <p className="font-bold flex items-center gap-1 text-indigo-950">🐾 ¿Por qué es útil esta característica?</p>
            <p className="text-indigo-950/80 leading-relaxed font-sans">
              <b>Entrega Limpia Multi-Inquilino (SaaS-Ready):</b> Al distribuir esta aplicación a diferentes peluquerías locales, evitas crear múltiples repositorios de código. Basta con que cada clínica configure su panel de marca una vez; el sistema persistirá los datos localmente en su propio navegador.
            </p>
            <div className="text-[10px] text-slate-500 pt-2 border-t border-indigo-200/50">
              ✔️ Todo el motor dinámico de citas, avisos de reprogramación y cupones de retención reflejará la configuración realizada en este módulo.
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
