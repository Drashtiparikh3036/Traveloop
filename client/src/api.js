/**
 * api.js — Centralized API client for the Travel Budget Engine.
 * Uses the Vite proxy (/api → localhost:8000) in dev.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Cities ───
export const getCities = () => api.get('/cities').then(r => r.data);

// ─── Trips ───
export const createTrip = (name) => api.post('/trips', { name }).then(r => r.data);
export const getTrips = () => api.get('/trips').then(r => r.data);
export const getTrip = (id) => api.get(`/trips/${id}`).then(r => r.data);
export const deleteTrip = (id) => api.delete(`/trips/${id}`);

// ─── Stops ───
export const addStop = (tripId, cityId, nights) =>
  api.post(`/trips/${tripId}/stops`, { city_id: cityId, nights }).then(r => r.data);
export const removeStop = (tripId, stopId) =>
  api.delete(`/trips/${tripId}/stops/${stopId}`);

// ─── Budget ───
export const getBudget = (tripId) =>
  api.get(`/trips/${tripId}/budget`).then(r => r.data);

// ─── Odoo Sync ───
export const syncToOdoo = (tripId) =>
  api.post(`/trips/${tripId}/sync`).then(r => r.data);

export default api;
