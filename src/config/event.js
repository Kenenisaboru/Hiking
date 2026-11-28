// Central event configuration for Phase 1.
// Hero image lives in /public/images/harar.webp and is served at /images/harar.webp.

export const EVENT = {
  title: 'Hiking & Campfire Night',
  department: 'Information Science Class',
  pillBadge: 'Post-Midterm Escape',
  tagline: 'One Class. One Journey. Endless Memories!',
  intro:
    "Let's take a break from lectures, assignments, and exams. Together, let's explore nature, enjoy the beautiful scenery, share laughter, strengthen our friendship, and create memories that will last forever.",
  highlight: 'Your presence will make this adventure even more special!',
  heading: "Let's Go Together!",
  destination: 'Harar',
  heroImage: '/images/harar.webp',
  ethiopianDate: '03/04/2019 E.C. (Tahsas 3, 2019)',
  gregorianDate: '12 Dec 2026',
  // TODO: confirm AM / local time
  time: '08:00',
  targetIsoDate: '2026-12-12T08:00:00+03:00',
  endIsoDate: '2026-12-13T16:00:00+03:00',
  contact: '+251-972938910',
  contactDigits: '251972938910',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Harar%2C+Ethiopia',
  // TODO: confirm exact campus gate / pickup spot
  meetingPoint: 'Main Campus Gate (07:45 assembly)',
  weatherTip: 'Harar nights drop to ~12–15°C — pack a warm hoodie & extra socks.',
  emergency: {
    organizerLabel: 'Trip Organizer',
    organizerPhone: '+251-972938910',
    redCrossLabel: 'Ethiopian Red Cross',
    redCrossPhone: '907',
  },
  activities: [
    { id: 'travel', labelKey: 'activities.travel', icon: 'Bus' },
    { id: 'food', labelKey: 'activities.food', icon: 'Utensils' },
    { id: 'camping', labelKey: 'activities.camping', icon: 'Tent' },
    { id: 'campfire', labelKey: 'activities.campfire', icon: 'Flame' },
    { id: 'music', labelKey: 'activities.music', icon: 'Music' },
  ],
  schedule: [
    { id: 'departure', time: '08:00', icon: 'Bus', titleKey: 'schedule.items.departure.title', descKey: 'schedule.items.departure.desc' },
    { id: 'hike', time: '10:30', icon: 'Mountain', titleKey: 'schedule.items.hike.title', descKey: 'schedule.items.hike.desc' },
    { id: 'campSetup', time: '16:00', icon: 'Tent', titleKey: 'schedule.items.campSetup.title', descKey: 'schedule.items.campSetup.desc' },
    { id: 'dinner', time: '18:30', icon: 'Utensils', titleKey: 'schedule.items.dinner.title', descKey: 'schedule.items.dinner.desc' },
    { id: 'campfire', time: '20:00', icon: 'Flame', titleKey: 'schedule.items.campfire.title', descKey: 'schedule.items.campfire.desc' },
    { id: 'musicGames', time: '21:15', icon: 'Music', titleKey: 'schedule.items.musicGames.title', descKey: 'schedule.items.musicGames.desc' },
    { id: 'sleep', time: '23:30', icon: 'Moon', titleKey: 'schedule.items.sleep.title', descKey: 'schedule.items.sleep.desc' },
    { id: 'return', time: '09:00 (+1)', icon: 'Sunrise', titleKey: 'schedule.items.return.title', descKey: 'schedule.items.return.desc' },
  ],
};
