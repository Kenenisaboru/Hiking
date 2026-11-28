// Phase 2 Data Layer: Connects to Node.js/Express + MongoDB REST API.
// Exactly matches previous function names and return shapes.
// Supports automatic IndexedDB offline queuing and deviceId persistence.

import {
  enqueueOfflineAction,
  getQueuedActions,
  removeQueuedAction,
} from './offlineQueue';

// API base URL configured via environment variable (defaults to /api/v1 for production or proxy)
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

const KEYS = {
  deviceId: 'hcn_device_id_v2',
  myRsvpId: 'hcn_my_rsvp_id_v1',
  adminToken: 'hcn_admin_jwt_v1',
  checklist: 'hcn_checklist_v1',
};

// Retrieve or generate persistent UUID deviceId
export function getDeviceId() {
  try {
    let id = localStorage.getItem(KEYS.deviceId);
    if (!id) {
      id = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem(KEYS.deviceId, id);
    }
    return id;
  } catch {
    return 'fallback-device-id';
  }
}

export function getAdminToken() {
  try {
    return localStorage.getItem(KEYS.adminToken);
  } catch {
    return null;
  }
}

export function setAdminToken(token) {
  try {
    if (token) localStorage.setItem(KEYS.adminToken, token);
    else localStorage.removeItem(KEYS.adminToken);
  } catch {
    // Ignore
  }
}

// Unified fetch wrapper with timeout, headers, and error handling
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = new Headers(options.headers || {});

  headers.set('x-device-id', getDeviceId());

  const token = getAdminToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Set JSON Content-Type unless body is FormData (multipart upload)
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : null;

    if (!res.ok) {
      const errorMsg = data?.message || `Request failed with status ${res.status}`;
      const err = new Error(errorMsg);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data?.data !== undefined ? data.data : data;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Connection timed out. The server might be waking up or slow.');
    }
    throw err;
  }
}

// ==================== OFFLINE SYNC DISPATCHER ====================
async function flushOfflineQueue() {
  if (!navigator.onLine) return;
  const queued = await getQueuedActions();
  if (!queued.length) return;

  for (const item of queued) {
    try {
      if (item.type === 'rsvp') {
        await request('/rsvps', {
          method: 'POST',
          body: JSON.stringify(item.payload),
        });
        await removeQueuedAction(item.queueId);
      } else if (item.type === 'payment') {
        const formData = new FormData();
        Object.entries(item.payload).forEach(([k, v]) => {
          if (v !== undefined && v !== null) formData.append(k, v);
        });
        await request('/payments', {
          method: 'POST',
          body: formData,
        });
        await removeQueuedAction(item.queueId);
      }
    } catch {
      // Keep in queue for next sync attempt
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', flushOfflineQueue);
  setTimeout(flushOfflineQueue, 2000);
}

// ==================== RSVPS ====================
export async function getRsvps() {
  try {
    return await request('/rsvps');
  } catch (err) {
    // Fallback to local storage if server unreachable
    const raw = localStorage.getItem('hcn_rsvps_v1');
    if (raw) return JSON.parse(raw);
    throw err;
  }
}

export function getMyRsvpId() {
  try {
    return localStorage.getItem(KEYS.myRsvpId) || null;
  } catch {
    return null;
  }
}

export async function addRsvp(payload) {
  try {
    const result = await request('/rsvps', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (result?.id) {
      try {
        localStorage.setItem(KEYS.myRsvpId, result.id);
      } catch {}
    }
    return result;
  } catch (err) {
    // Offline Queue support
    if (!navigator.onLine || err.message?.includes('Failed to fetch')) {
      const localEntry = {
        id: `rsvp-offline-${Date.now()}`,
        name: payload.name,
        status: payload.status,
        guests: payload.guests || 0,
        note: payload.note || '',
        createdAt: new Date().toISOString(),
        waitingToSync: true,
      };
      await enqueueOfflineAction({ type: 'rsvp', payload });
      return localEntry;
    }
    throw err;
  }
}

export async function updateRsvp(id, payload) {
  return addRsvp(payload);
}

// ==================== PAYMENTS ====================
export async function getPayments() {
  return request('/payments');
}

export async function getMyPayments() {
  try {
    const payments = await request('/payments/my');
    // Also include any queued unsynced payment
    const queued = await getQueuedActions();
    const offlinePayments = queued
      .filter((q) => q.type === 'payment')
      .map((q) => ({
        id: `offline-${q.queueId}`,
        fullName: q.payload.fullName,
        phone: q.payload.phone,
        amount: q.payload.amount,
        method: q.payload.method,
        reference: q.payload.reference,
        status: 'pending',
        organizerNote: 'Waiting to sync with server when online.',
        waitingToSync: true,
        submittedAt: q.queuedAt,
      }));
    return [...offlinePayments, ...payments];
  } catch (err) {
    const queued = await getQueuedActions();
    return queued
      .filter((q) => q.type === 'payment')
      .map((q) => ({
        id: `offline-${q.queueId}`,
        fullName: q.payload.fullName,
        phone: q.payload.phone,
        amount: q.payload.amount,
        method: q.payload.method,
        reference: q.payload.reference,
        status: 'pending',
        organizerNote: 'Offline — Waiting to sync.',
        waitingToSync: true,
        submittedAt: q.queuedAt,
      }));
  }
}

export async function submitPayment({ fullName, phone, amount, method, reference, screenshotUrl }) {
  const formData = new FormData();
  formData.append('fullName', fullName);
  formData.append('phone', phone);
  formData.append('amount', String(amount));
  formData.append('method', method);
  formData.append('reference', reference);

  // Convert base64 screenshotUrl to Blob if present
  if (screenshotUrl && screenshotUrl.startsWith('data:image/')) {
    try {
      const [header, base64] = screenshotUrl.split(',');
      const mime = header.match(/:(.*?);/)[1];
      const binary = atob(base64);
      const array = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
      const blob = new Blob([array], { type: mime });
      formData.append('screenshot', blob, 'screenshot.jpg');
    } catch {
      // Continue without screenshot if conversion fails
    }
  }

  try {
    return await request('/payments', {
      method: 'POST',
      body: formData,
    });
  } catch (err) {
    if (!navigator.onLine || err.message?.includes('Failed to fetch')) {
      await enqueueOfflineAction({
        type: 'payment',
        payload: { fullName, phone, amount, method, reference },
      });
      return {
        id: `pay-offline-${Date.now()}`,
        fullName,
        phone,
        amount,
        method,
        reference,
        status: 'pending',
        organizerNote: 'Offline — Waiting to sync.',
        waitingToSync: true,
        submittedAt: new Date().toISOString(),
      };
    }
    throw err;
  }
}

export async function updatePaymentStatus(paymentId, status, organizerNote = '') {
  return request(`/payments/${paymentId}/review`, {
    method: 'PATCH',
    body: JSON.stringify({ status, organizerNote }),
  });
}

export async function getPaymentSummary() {
  return request('/payments/summary');
}

// ==================== POLLS ====================
export async function getPolls() {
  return request('/polls');
}

export async function votePoll(pollId, optionId) {
  return request('/polls/vote', {
    method: 'POST',
    body: JSON.stringify({ pollId, optionId }),
  });
}

// ==================== PHOTOS ====================
export async function getPhotos() {
  return request('/photos');
}

export async function addPhoto({ url, caption = '' }) {
  const formData = new FormData();
  formData.append('caption', caption);

  if (url && url.startsWith('data:image/')) {
    const [header, base64] = url.split(',');
    const mime = header.match(/:(.*?);/)[1];
    const binary = atob(base64);
    const array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
    const blob = new Blob([array], { type: mime });
    formData.append('photo', blob, 'photo.webp');
  }

  return request('/photos', {
    method: 'POST',
    body: formData,
  });
}

export async function removePhoto(photoId) {
  return request(`/photos/${photoId}`, {
    method: 'DELETE',
  });
}

// ==================== PACKING CHECKLIST (Device Storage) ====================
const SEED_CHECKLIST = [
  { id: 'c1', label: 'Warm jacket / hoodie for Harar night', labelAm: 'ለሐረር ምሽት ሞቅ ያለ ጃኬት', checked: false },
  { id: 'c2', label: 'Comfortable hiking shoes & extra socks', labelAm: 'ምቹ የእግር ጉዞ ጫማ እና ካልሲ', checked: false },
  { id: 'c3', label: 'Reusable water bottle (2L+)', labelAm: 'የውሃ ጠርሙስ (2 ሊትር+)', checked: false },
  { id: 'c4', label: 'Power bank & charging cable', labelAm: 'ፓወር ባንክ እና ቻርጀር', checked: false },
  { id: 'c5', label: 'Flashlight or headlamp', labelAm: 'ባትሪ / የጭንቅላት መብራት', checked: false },
  { id: 'c6', label: 'Sleeping bag or light blanket', labelAm: 'መኝታ ከረጢት ወይም ብርድ ልብስ', checked: false },
  { id: 'c7', label: 'Student ID & personal meds', labelAm: 'የተማሪ መታወቂያ እና የግል መድሃኒት', checked: false },
];

export async function getChecklist() {
  try {
    const raw = localStorage.getItem(KEYS.checklist);
    if (!raw) {
      localStorage.setItem(KEYS.checklist, JSON.stringify(SEED_CHECKLIST));
      return SEED_CHECKLIST;
    }
    return JSON.parse(raw);
  } catch {
    return SEED_CHECKLIST;
  }
}

export async function toggleChecklistItem(itemId) {
  const items = await getChecklist();
  const updated = items.map((item) =>
    item.id === itemId ? { ...item, checked: !item.checked } : item
  );
  try {
    localStorage.setItem(KEYS.checklist, JSON.stringify(updated));
  } catch {}
  return updated;
}

export async function addChecklistItem(label) {
  const items = await getChecklist();
  const entry = {
    id: `c-${Date.now()}`,
    label: label.trim(),
    labelAm: label.trim(),
    checked: false,
    custom: true,
  };
  const updated = [...items, entry];
  try {
    localStorage.setItem(KEYS.checklist, JSON.stringify(updated));
  } catch {}
  return updated;
}

export async function removeChecklistItem(itemId) {
  const items = await getChecklist();
  const updated = items.filter((i) => i.id !== itemId);
  try {
    localStorage.setItem(KEYS.checklist, JSON.stringify(updated));
  } catch {}
  return updated;
}
