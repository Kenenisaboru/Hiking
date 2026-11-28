// Phase 1 Data Layer — localStorage + seed data with async network simulation.
// In Phase 2, replace the body of these functions with fetch() calls to your backend API
// without changing any UI components or hooks.

const KEYS = {
  rsvps: 'hcn_rsvps_v1',
  myRsvpId: 'hcn_my_rsvp_id_v1',
  polls: 'hcn_polls_v1',
  pollVotes: 'hcn_poll_votes_v1',
  photos: 'hcn_photos_v1',
  checklist: 'hcn_checklist_v1',
};

const SEED_RSVPS = [
  {
    id: 'rsvp-1',
    name: 'Kenenisa T.',
    status: 'going',
    guests: 0,
    note: 'Bringing my acoustic guitar for the campfire!',
    createdAt: '2026-11-20T09:00:00Z',
  },
  {
    id: 'rsvp-2',
    name: 'Selamawit B.',
    status: 'going',
    guests: 1,
    note: 'So excited after mid-exams!',
    createdAt: '2026-11-21T12:30:00Z',
  },
  {
    id: 'rsvp-3',
    name: 'Dawit M.',
    status: 'maybe',
    guests: 0,
    note: 'Confirming Friday evening.',
    createdAt: '2026-11-22T15:15:00Z',
  },
];

const SEED_POLLS = [
  {
    id: 'poll-food',
    question: 'What should we prioritize for dinner & snacks?',
    questionAm: 'ለእራት እና ለመክሰስ የቱ ይቅደም?',
    options: [
      { id: 'f1', label: 'BBQ & Roasted Corn', votes: 14 },
      { id: 'f2', label: 'Traditional Injera & Tibs', votes: 19 },
      { id: 'f3', label: 'Sandwiches, Fruit & Hot Tea', votes: 8 },
    ],
  },
  {
    id: 'poll-music',
    question: 'Campfire Music Vibe',
    questionAm: 'የእሳት ዳር ሙዚቃ ምርጫ',
    options: [
      { id: 'm1', label: 'Ethiopian Classics & Acoustic', votes: 18 },
      { id: 'm2', label: 'Afrobeats & Dance Mix', votes: 12 },
      { id: 'm3', label: 'Chill Lo-Fi & Sing-along', votes: 9 },
    ],
  },
];

const SEED_CHECKLIST = [
  { id: 'c1', label: 'Warm jacket / hoodie for Harar night', labelAm: 'ለሐረር ምሽት ሞቅ ያለ ጃኬት', checked: false },
  { id: 'c2', label: 'Comfortable hiking shoes & extra socks', labelAm: 'ምቹ የእግር ጉዞ ጫማ እና ካልሲ', checked: false },
  { id: 'c3', label: 'Reusable water bottle (2L+)', labelAm: 'የውሃ ጠርሙስ (2 ሊትር+)', checked: false },
  { id: 'c4', label: 'Power bank & charging cable', labelAm: 'ፓወር ባንክ እና ቻርጀር', checked: false },
  { id: 'c5', label: 'Flashlight or headlamp', labelAm: 'ባትሪ / የጭንቅላት መብራት', checked: false },
  { id: 'c6', label: 'Sleeping bag or light blanket', labelAm: 'መኝታ ከረጢት ወይም ብርድ ልብስ', checked: false },
  { id: 'c7', label: 'Student ID & personal meds', labelAm: 'የተማሪ መታወቂያ እና የግል መድሃኒት', checked: false },
];

const SEED_PHOTOS = [
  {
    id: 'photo-1',
    url: '/images/harar.webp',
    caption: 'Harar hills & campfire vibes',
    createdAt: '2026-11-20T10:00:00Z',
  },
];

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    throw new Error('Storage is full or unavailable on this device.');
  }
}

export async function getRsvps() {
  await delay();
  return readStore(KEYS.rsvps, SEED_RSVPS);
}

export function getMyRsvpId() {
  try {
    return localStorage.getItem(KEYS.myRsvpId) || null;
  } catch {
    return null;
  }
}

export async function addRsvp({ name, status, guests = 0, note = '' }) {
  await delay(160);
  const trimmedName = String(name || '').trim();
  if (!trimmedName) {
    throw new Error('Name is required.');
  }
  const list = readStore(KEYS.rsvps, SEED_RSVPS);
  const entry = {
    id: `rsvp-${Date.now()}`,
    name: trimmedName,
    status,
    guests: Math.max(0, Math.min(10, Number(guests) || 0)),
    note: String(note || '').trim(),
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...list];
  writeStore(KEYS.rsvps, updated);
  try {
    localStorage.setItem(KEYS.myRsvpId, entry.id);
  } catch {
    // Ignore storage errors
  }
  return entry;
}

export async function updateRsvp(id, { name, status, guests = 0, note = '' }) {
  await delay(140);
  const trimmedName = String(name || '').trim();
  if (!trimmedName) {
    throw new Error('Name is required.');
  }
  const list = readStore(KEYS.rsvps, SEED_RSVPS);
  let updatedEntry = null;
  const updated = list.map((item) => {
    if (item.id !== id) return item;
    updatedEntry = {
      ...item,
      name: trimmedName,
      status,
      guests: Math.max(0, Math.min(10, Number(guests) || 0)),
      note: String(note || '').trim(),
      updatedAt: new Date().toISOString(),
    };
    return updatedEntry;
  });
  if (!updatedEntry) {
    return addRsvp({ name, status, guests, note });
  }
  writeStore(KEYS.rsvps, updated);
  return updatedEntry;
}

export async function getPolls() {
  await delay();
  const polls = readStore(KEYS.polls, SEED_POLLS);
  const userVotes = readStore(KEYS.pollVotes, {});
  return { polls, userVotes };
}

export async function votePoll(pollId, optionId) {
  await delay(120);
  const polls = readStore(KEYS.polls, SEED_POLLS);
  const userVotes = readStore(KEYS.pollVotes, {});
  const previousOptionId = userVotes[pollId];

  const updatedPolls = polls.map((poll) => {
    if (poll.id !== pollId) return poll;
    return {
      ...poll,
      options: poll.options.map((opt) => {
        let nextVotes = opt.votes;
        if (opt.id === previousOptionId) nextVotes = Math.max(0, nextVotes - 1);
        if (opt.id === optionId) nextVotes += 1;
        return { ...opt, votes: nextVotes };
      }),
    };
  });

  const nextUserVotes = { ...userVotes, [pollId]: optionId };
  writeStore(KEYS.polls, updatedPolls);
  writeStore(KEYS.pollVotes, nextUserVotes);
  return { polls: updatedPolls, userVotes: nextUserVotes };
}

export async function getChecklist() {
  await delay(80);
  return readStore(KEYS.checklist, SEED_CHECKLIST);
}

export async function toggleChecklistItem(itemId) {
  await delay(60);
  const items = readStore(KEYS.checklist, SEED_CHECKLIST);
  const updated = items.map((item) =>
    item.id === itemId ? { ...item, checked: !item.checked } : item
  );
  writeStore(KEYS.checklist, updated);
  return updated;
}

export async function addChecklistItem(label) {
  await delay(80);
  const trimmed = String(label || '').trim();
  if (!trimmed) throw new Error('Item name is required.');
  const items = readStore(KEYS.checklist, SEED_CHECKLIST);
  const entry = {
    id: `c-${Date.now()}`,
    label: trimmed,
    labelAm: trimmed,
    checked: false,
    custom: true,
  };
  const updated = [...items, entry];
  writeStore(KEYS.checklist, updated);
  return updated;
}

export async function removeChecklistItem(itemId) {
  await delay(60);
  const items = readStore(KEYS.checklist, SEED_CHECKLIST);
  const updated = items.filter((item) => item.id !== itemId);
  writeStore(KEYS.checklist, updated);
  return updated;
}

export async function getPhotos() {
  await delay();
  return readStore(KEYS.photos, SEED_PHOTOS);
}

export async function addPhoto({ url, caption = '' }) {
  await delay(140);
  if (!url) {
    throw new Error('No image data provided.');
  }
  const photos = readStore(KEYS.photos, SEED_PHOTOS);
  const entry = {
    id: `photo-${Date.now()}`,
    url,
    caption: String(caption || '').trim(),
    createdAt: new Date().toISOString(),
    custom: true,
  };
  const updated = [entry, ...photos];
  writeStore(KEYS.photos, updated);
  return entry;
}

export async function removePhoto(photoId) {
  await delay(80);
  const photos = readStore(KEYS.photos, SEED_PHOTOS);
  const updated = photos.filter((p) => p.id !== photoId);
  writeStore(KEYS.photos, updated);
  return updated;
}
