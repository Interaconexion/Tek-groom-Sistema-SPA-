/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DogSize = 'pequeño' | 'mediano' | 'grande' | 'gigante';

export type HairType = 'corto' | 'largo' | 'rizado' | 'doble_capa';

export type ServiceCategory = 'baño' | 'corta' | 'grooming_completo';

export interface MonitoringRecord {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'anterior' | 'posterior'; // 'anterior' (antes de la sesión) or 'posterior' (después de la sesión)
  notes: string; // Detalle del seguimiento, comportamiento, piel, shampoo, o comentarios de evolución
  author: string; // Estilista o administrador que redacta
}

export interface Pet {
  id: string;
  name: string;
  breed: string; // Raza
  size: DogSize;
  hairType: HairType;
  weight: number; // kg
  behaviorAlerts: string[]; // Alertas de comportamiento, ej: "Nervioso con secador", "No le gusta que le toquen las patitas"
  notes: string;
  ownerId: string;
  monitoringRecords?: MonitoringRecord[]; // Bitácora de seguimiento previo y posterior
  species?: 'perro' | 'gato'; // Tipo de mascota (gato o perro)
  birthDate?: string; // Fecha de nacimiento (AAAA-MM-DD o MM-DD)
  nextBathSuggestedDate?: string; // Siguiente baño sugerido (AAAA-MM-DD)
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  pets: Pet[];
}

export interface Service {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
  durationMin: Record<DogSize, number>; // Duratión en minutos por tamaño
  priceMap: Record<DogSize, number>; // Precio por tamaño
  bufferMin: number; // Tiempo de buffer (tiempos muertos para limpieza/desinfección)
  shampooYieldMl: Record<DogSize, number>; // Consumo estimado de shampoo por tamaño
}

export interface ExtraAddon {
  id: string;
  name: string;
  price: number;
  durationMin: number;
  description: string;
}

export type AppointmentStatus = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';
export type PaymentStatus = 'pendiente' | 'depositado' | 'pagado_total';
export type PaymentMethod = 'efectivo' | 'transferencia' | 'tarjeta' | 'online';

export interface Appointment {
  id: string;
  clientId: string;
  petId: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // Duración total (servicio base + extras) en minutos
  bufferTime: number; // Buffer de limpieza asignado tras la cita
  price: number; // Monto total calculado
  depositCharged: number; // Anticipo cobrado
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  notes?: string;
  extras: string[]; // IDs de extras seleccionados
  tip: number; // Propina para el estilista
  groomerName: string; // Nombre del estilista asignado
}

export interface TimeBlock {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  reason: string; // Razón del bloqueo, ej: "Limpieza profunda", "Almuerzo del equipo"
}

export interface SpaBranding {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  instagram?: string;
  facebook?: string;
  primaryColor?: string; // e.g. indigo, emerald, rose, blue, etc. for visual personalization
  isSubscriptionActive?: boolean; // Toggles whether operational access is active (e.g. shampoo subscription purchase locked)
  shampooLicenseKey?: string; // Code supplied with the latest shipping box
  licenseExpirationDate?: string; // When the licensed access runs out (YYYY-MM-DD)
  shampooBottlesCount?: number; // Estimated stock level of specialized shampoo bottles
}

