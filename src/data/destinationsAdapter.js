import { destinations as rawDestinations } from '../../../destinations.js';
import { getPlaceBookingUrl, getActivityBookingUrl } from './bucketlisttUrls.js';

// Visual & atmospheric profiles keyed strictly to the real places in destinations.js.
// No fake places or fake prices are invented here.
const BIOME_PROFILES = {
  'Triveni ghat': {
    region: 'Rishikesh & Ganga',
    biome: 'river-twilight',
    weatherLabel: 'Evening Ganga Mist • 21°C',
    timeOfDay: 'Twilight Aarti Hour',
    particleType: 'embers',
    tagline: 'Lantern-lit ghats beside sacred mountain currents.',
    accent: '#f59e0b',
    landmarkStyle: 'ghat',
  },
  'Jim corbett': {
    region: 'Corbett & Tehri',
    biome: 'forest-canopy',
    weatherLabel: 'Emerald Canopy Breeze • 23°C',
    timeOfDay: 'Morning Safari Sunbeams',
    particleType: 'leaves',
    tagline: 'Sal forests, canyon drop platforms & Himalayan foothills.',
    accent: '#10b981',
    landmarkStyle: 'tower',
  },
  'Skywing adventure': {
    region: 'Mussoorie & Hills',
    biome: 'mountain-ridge',
    weatherLabel: 'Crisp Ridge Tailwind • 16°C',
    timeOfDay: 'Golden Ridge Afternoon',
    particleType: 'clouds',
    tagline: 'High-altitude launch pads overlooking misty Doon valleys.',
    accent: '#38bdf8',
    landmarkStyle: 'glider',
  },
  'High Fly Adventure': {
    region: 'Mussoorie & Hills',
    biome: 'mountain-ridge',
    weatherLabel: 'Cool Pine Fog • 15°C',
    timeOfDay: 'Misty Hilltop Noon',
    particleType: 'snow',
    tagline: 'Ziplines, sky bridges, and 105 ft swings in the pines.',
    accent: '#60a5fa',
    landmarkStyle: 'zipline',
  },
  'HAP- Hikers Adventure Park': {
    region: 'Rishikesh & Ganga',
    biome: 'canyon-park',
    weatherLabel: 'Clear Canyon Breeze • 24°C',
    timeOfDay: 'Late Afternoon Rush',
    particleType: 'sparks',
    tagline: 'Roller-coaster ziplines, go-kart tracks & paintball arenas.',
    accent: '#f97316',
    landmarkStyle: 'park',
  },
  'Kanatal Outdoors': {
    region: 'Mussoorie & Hills',
    biome: 'alpine-snow',
    weatherLabel: 'Alpine Chill & Drifting Snow • 11°C',
    timeOfDay: 'Crisp Mountain Dusk',
    particleType: 'snow',
    tagline: 'Sky cycling and horizon bridges above cedar ridges.',
    accent: '#38bdf8',
    landmarkStyle: 'bridge',
  },
  Jaipur: {
    region: 'Jaipur & Rajasthan',
    biome: 'sandstone-sunset',
    weatherLabel: 'Golden Hour Warmth • 29°C',
    timeOfDay: 'Amber Sunset',
    particleType: 'dust',
    tagline: 'Pink City forts, hot air balloons & bustling heritage lanes.',
    accent: '#fb7185',
    landmarkStyle: 'palace',
  },
  'Hathi Gaon (Elephant Village)': {
    region: 'Jaipur & Rajasthan',
    biome: 'sandstone-sunset',
    weatherLabel: 'Warm Oasis Breeze • 28°C',
    timeOfDay: 'Morning Courtyard Light',
    particleType: 'dust',
    tagline: 'Aravalli foothills sanctuary near Amber Fort.',
    accent: '#f59e0b',
    landmarkStyle: 'arch',
  },
  'Jhalana Leopard Safari': {
    region: 'Jaipur & Rajasthan',
    biome: 'savanna-dusk',
    weatherLabel: 'Dry Scrub Dusk • 26°C',
    timeOfDay: 'Leopard Twilight',
    particleType: 'fireflies',
    tagline: 'Rocky Aravalli reserve trails right beside Jaipur.',
    accent: '#eab308',
    landmarkStyle: 'safari',
  },
  'Ranthambore Safari': {
    region: 'Jaipur & Rajasthan',
    biome: 'savanna-dusk',
    weatherLabel: 'Golden Jungle Haze • 27°C',
    timeOfDay: 'Dawn Gypsy Track',
    particleType: 'leaves',
    tagline: 'Ancient fort ruins and wild tiger territory trails.',
    accent: '#f97316',
    landmarkStyle: 'safari',
  },
  'Mount Abu': {
    region: 'Jaipur & Rajasthan',
    biome: 'cloud-summit',
    weatherLabel: 'High Plateau Breeze • 20°C',
    timeOfDay: 'Clear Sky Drop Zone',
    particleType: 'clouds',
    tagline: 'Rajasthan’s highest hill station & tandem skydiving drop zone.',
    accent: '#38bdf8',
    landmarkStyle: 'glider',
  },
  'Jawai Safari': {
    region: 'Jaipur & Rajasthan',
    biome: 'granite-sunset',
    weatherLabel: 'Granite Hills Sunset • 25°C',
    timeOfDay: 'Crimson Horizon',
    particleType: 'dust',
    tagline: 'Dramatic granite outcrops, lakes & leopard trails.',
    accent: '#fb923c',
    landmarkStyle: 'safari',
  },
  'Splash Bungy': {
    region: 'Rishikesh & Ganga',
    biome: 'river-canyon',
    weatherLabel: 'Cool River Spray • 22°C',
    timeOfDay: 'Sunlit Gorge',
    particleType: 'rain',
    tagline: '109M water-touch bungy plunges over canyon waters.',
    accent: '#22d3ee',
    landmarkStyle: 'tower',
  },
  'Himalayan Bungee': {
    region: 'Rishikesh & Ganga',
    biome: 'river-canyon',
    weatherLabel: 'Valley Gusts • 21°C',
    timeOfDay: 'Mountain Noon',
    particleType: 'clouds',
    tagline: 'High-altitude jump towers framed by Himalayan peaks.',
    accent: '#38bdf8',
    landmarkStyle: 'tower',
  },
  'Dronecraft River rafting': {
    region: 'Rishikesh & Ganga',
    biome: 'river-canyon',
    weatherLabel: 'Whitewater Mist • 22°C',
    timeOfDay: 'Morning Rapids',
    particleType: 'rain',
    tagline: '12KM to 26KM whitewater stretches down the Ganga.',
    accent: '#06b6d4',
    landmarkStyle: 'river',
  },
  "Maa Ganga Bungee: India's Highest Bungy Jump": {
    region: 'Rishikesh & Ganga',
    biome: 'river-canyon',
    weatherLabel: 'Canyon Crosswind • 20°C',
    timeOfDay: 'Golden Canyon Glow',
    particleType: 'sparks',
    tagline: 'Rooftop & high-elevation bungy over the sacred valley.',
    accent: '#f43f5e',
    landmarkStyle: 'tower',
  },
  'Jumpin Heights': {
    region: 'Rishikesh & Ganga',
    biome: 'river-canyon',
    weatherLabel: 'Valley Clear Sky • 23°C',
    timeOfDay: 'Afternoon Thrill Window',
    particleType: 'clouds',
    tagline: 'Iconic Mohan Chatti jump zone in the Rishikesh hills.',
    accent: '#f59e0b',
    landmarkStyle: 'tower',
  },
  'Thrill Factory - Bungee & more': {
    region: 'Rishikesh & Ganga',
    biome: 'canyon-park',
    weatherLabel: 'Neon Dusk Breeze • 22°C',
    timeOfDay: 'Evening Floodlights',
    particleType: 'sparks',
    tagline: 'Multi-thrill adventure hub with bungy, sky cycling & more.',
    accent: '#a855f7',
    landmarkStyle: 'park',
  },
  'Zip Line Over Ganga': {
    region: 'Rishikesh & Ganga',
    biome: 'river-canyon',
    weatherLabel: 'River Valley Tailwind • 23°C',
    timeOfDay: 'Sunburst Canyon',
    particleType: 'clouds',
    tagline: '800M high-speed flight stretched across the Ganga.',
    accent: '#14b8a6',
    landmarkStyle: 'zipline',
  },
  Rishikesh: {
    region: 'Rishikesh & Ganga',
    biome: 'river-twilight',
    weatherLabel: 'Himalayan River Breeze • 22°C',
    timeOfDay: 'Evening Riverside Glow',
    particleType: 'embers',
    tagline: 'Adventure capital of India: bikes, paramotoring & canyon trails.',
    accent: '#2dd4bf',
    landmarkStyle: 'bridge',
  },
  Haridwar: {
    region: 'Rishikesh & Ganga',
    biome: 'river-twilight',
    weatherLabel: 'Calm Valley Air • 24°C',
    timeOfDay: 'Sunrise Paramotor Flight',
    particleType: 'embers',
    tagline: '60–70 min paramotoring expedition flights over sacred plains.',
    accent: '#f59e0b',
    landmarkStyle: 'glider',
  },
  'Tehri Water Sports': {
    region: 'Corbett & Tehri',
    biome: 'alpine-lake',
    weatherLabel: 'Coastal Lake Mist • 19°C',
    timeOfDay: 'Turquoise Afternoon',
    particleType: 'rain',
    tagline: 'Expansive emerald reservoir surrounded by Garhwal peaks.',
    accent: '#0ea5e9',
    landmarkStyle: 'river',
  },
};

const LANDMARK_COORDS = [
  { x: 260, y: 240 },
  { x: 640, y: 190 },
  { x: 1020, y: 250 },
  { x: 340, y: 540 },
  { x: 740, y: 510 },
  { x: 1090, y: 560 },
  { x: 520, y: 360 },
  { x: 890, y: 370 },
];

export const REGIONS = [
  'All',
  'Jaipur & Rajasthan',
  'Rishikesh & Ganga',
  'Mussoorie & Hills',
  'Corbett & Tehri',
];

export const GAME_DESTINATIONS = rawDestinations
  .filter((d) => d.place !== 'Unassigned / Location Not Specified')
  .map((entry, idx) => {
    const profile = BIOME_PROFILES[entry.place] || {
      region: 'Rishikesh & Ganga',
      biome: 'river-canyon',
      weatherLabel: 'Clear Sky • 22°C',
      timeOfDay: 'Afternoon',
      particleType: 'clouds',
      tagline: 'Real Bucketlistt adventure destination.',
      accent: '#f59e0b',
      landmarkStyle: 'park',
    };

    const activities = entry.activities.map((name, actIdx) => ({
      id: `${idx}-${actIdx}`,
      name,
      bookingUrl: getActivityBookingUrl(entry.place, name),
    }));

    // Select up to 6 distinct real activities to place as walkable landmarks on the 2D map
    // (skip duplicate venue-title-only entries when multiple real sub-activities exist)
    const filteredForMap =
      activities.length > 1
        ? activities.filter((a) => a.name.toLowerCase() !== entry.place.toLowerCase())
        : activities;

    const mapActivities = filteredForMap.slice(0, 6).map((act, i) => ({
      ...act,
      x: LANDMARK_COORDS[i % LANDMARK_COORDS.length].x,
      y: LANDMARK_COORDS[i % LANDMARK_COORDS.length].y,
      style: profile.landmarkStyle,
    }));

    return {
      id: entry.place.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      place: entry.place,
      ...profile,
      bookingUrl: getPlaceBookingUrl(entry.place),
      activities,
      mapLandmarks: mapActivities,
    };
  });

export function getDestinationByPlace(placeName) {
  return GAME_DESTINATIONS.find((d) => d.place === placeName) || GAME_DESTINATIONS[0];
}
