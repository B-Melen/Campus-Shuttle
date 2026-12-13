// All data in this file is fictional sample data for a class project.
// Nothing here is connected to real shuttles, locations, payments or people.

export const RIDE_LINE = '562-555-0148';

export const NEED_LABELS = {
  ramp: 'Needs ramp',
  space: 'Wheelchair space',
  extra: 'Extra boarding time',
  audio: 'Audio guidance',
  haptic: 'Haptic alerts',
  screenReader: 'Uses a screen reader',
};

export const RIDERS = {
  maya: {
    id: 'maya',
    name: 'Maya',
    fullName: 'Maya Torres',
    description: 'Power-wheelchair user, junior in biology',
    needs: { ramp: true, space: true, extra: true, audio: false, haptic: true, screenReader: false },
    home: 'Parkside Hall, east curb',
    destination: 'Science Complex, south entrance',
    classTime: '2:30 pm',
    now: '2:00',
  },
  david: {
    id: 'david',
    name: 'David',
    fullName: 'David Okafor',
    description: 'Blind graduate student, VoiceOver user',
    needs: { ramp: false, space: false, extra: false, audio: true, haptic: true, screenReader: true },
    home: 'Library North pickup',
    destination: 'Engineering Building',
    classTime: '6:00 pm',
    now: '5:41',
  },
};

export const SAVED_PLACES = [
  { id: 'parkside-e', name: 'Parkside Hall, east curb', note: 'Step-free stop' },
  { id: 'science', name: 'Science Complex, south entrance', note: 'Step-free stop' },
  { id: 'library-n', name: 'Library North pickup', note: 'Help point with speaker' },
  { id: 'engineering', name: 'Engineering Building', note: 'Step-free stop' },
];

export const LATER_TIMES = [
  { id: 't1530', label: 'Today, 3:30 pm' },
  { id: 't1700', label: 'Today, 5:00 pm', noService: true },
  { id: 'tmrw', label: 'Tomorrow, 9:00 am' },
];

// Pickup windows returned by the simulated trip search for Maya.
// `needsSpace: false` shuttles are only offered if the rider has not saved
// a wheelchair-space need (FR-6: never offer a shuttle that cannot board you).
export const PICKUP_WINDOWS = {
  now: [
    { id: 'w1', time: '2:10 – 2:15', arrive: '2:22', shuttle: 'S-12', where: 'Parkside Hall, east curb', path: 'Step-free path, 2 min', rank: 'Best match', rampCheck: '1:58', hasSpace: true, lateForClass: false },
    { id: 'w2', time: '2:14 – 2:19', arrive: '2:27', shuttle: 'S-04', where: 'Dorm Lot B', path: 'Step-free path, 4 min', rank: '', rampCheck: '1:52', hasSpace: true, lateForClass: false, tight: true },
    { id: 'w3', time: '2:25 – 2:30', arrive: '2:37', shuttle: 'S-09', where: 'Parkside Hall, east curb', path: 'Step-free path, 2 min', rank: '', rampCheck: '1:55', hasSpace: true, lateForClass: true },
    { id: 'w0', time: '2:08 – 2:12', arrive: '2:19', shuttle: 'S-02', where: 'Parkside Hall, east curb', path: 'Step-free path, 2 min', rank: '', rampCheck: '1:49', hasSpace: false, lateForClass: false },
  ],
  t1530: [
    { id: 'l1', time: '3:30 – 3:35', arrive: '3:42', shuttle: 'S-07', where: 'Parkside Hall, east curb', path: 'Step-free path, 2 min', rank: 'Best match', rampCheck: '3:10', hasSpace: true, lateForClass: false },
    { id: 'l2', time: '3:38 – 3:43', arrive: '3:50', shuttle: 'S-12', where: 'Dorm Lot B', path: 'Step-free path, 4 min', rank: '', rampCheck: '3:12', hasSpace: true, lateForClass: false },
  ],
  tmrw: [
    { id: 'm1', time: '9:00 – 9:05', arrive: '9:12', shuttle: 'S-04', where: 'Parkside Hall, east curb', path: 'Step-free path, 2 min', rank: 'Best match', rampCheck: '8:40', hasSpace: true, lateForClass: false },
  ],
  t1700: [],
};

// Alternatives shown when no shuttle can board the rider (UC-1 alternate path A).
export const NO_SERVICE_ALTERNATIVES = {
  reason: 'No shuttle with an open wheelchair space and a passed ramp check is free around 5:00 pm. Two accessible shuttles are in maintenance this evening.',
  nextWindow: { id: 'n1', time: '5:25 – 5:30', arrive: '5:37', shuttle: 'S-07', where: 'Parkside Hall, east curb', path: 'Step-free path, 2 min', rank: 'Next suitable time', rampCheck: '4:58', hasSpace: true, lateForClass: false },
  nearbyWindow: { id: 'n2', time: '4:52 – 4:57', arrive: '5:06', shuttle: 'S-09', where: 'Dorm Lot B', path: 'Step-free path, 4 min', rank: 'Earlier, nearby stop', rampCheck: '4:30', hasSpace: true, lateForClass: false },
};

export const REPLACEMENT = { shuttle: 'S-07', arrives: '2:19', arriveClass: '2:26', where: 'Parkside Hall, east curb' };
export const STAFFED_VAN = { vehicle: 'V-2', arrives: '2:21', arriveClass: '2:28', where: 'Parkside Hall, east curb' };
export const AGENT = { name: 'Jordan', team: 'Shuttle Support' };

export const NEW_PICKUP_POINTS = [
  { id: 'p1', name: 'Dorm Lot B', walk: '4 min step-free path', pickup: '2:17', tag: ['ok', 'Ramp-ready shuttle S-07'] },
  { id: 'p2', name: 'Parkside Hall, west curb', walk: '2 min step-free path', pickup: '2:20', tag: ['warn', 'Gentle slope, 4%'] },
];

// David's booked ride and the shuttles that pass his stop (UC-2).
export const DAVID_TRIP = {
  shuttle: 'S-12',
  route: 'Engineering',
  stop: 'Library North pickup',
  walk: '4 minute walk',
  pickup: '5:50',
  arrive: '5:56',
  chime: 'two-tone chime',
  door: 'right',
};

export const WALK_STEPS = [
  'Exit the library through the north doors. The ramp is to your left.',
  'Follow the tactile path straight ahead for 40 meters.',
  'At the planter, turn right. The bench is on your right.',
  'You have reached Library North pickup. The help point is one step to your left.',
];

export const OTHER_SHUTTLE = { shuttle: 'S-04', route: 'Housing' };

export const PAST_TRIPS = [
  { id: 'pt1', when: 'Yesterday, 4:10 pm', from: 'Library North', to: 'Parkside Hall', note: 'On time. Ramp worked.' },
  { id: 'pt2', when: 'Mon, 9:05 am', from: 'Parkside Hall', to: 'Science Complex', note: 'Arrived 3 min late. Construction detour.' },
];

export const REPORT_CATEGORIES = [
  'Ramp or lift did not work',
  'Wheelchair space was occupied',
  'Stop is blocked or not step-free',
  'Announcement was missing or unclear',
  'Something else',
];
