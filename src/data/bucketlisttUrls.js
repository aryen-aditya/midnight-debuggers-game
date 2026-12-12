// Verified real bucketlistt.com URLs sourced from bucketlistt.com/sitemap.xml.
// Every outbound link is routed through withReferral() to enforce ?ref=midnight-debuggers.

export const REF_PARAM = 'ref=midnight-debuggers';

export function withReferral(rawUrl) {
  const base = rawUrl || 'https://www.bucketlistt.com';
  if (base.includes('ref=midnight-debuggers')) return base;
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}${REF_PARAM}`;
}

export const PLACE_URL_MAP = {
  'Triveni ghat': 'https://www.bucketlistt.com/rishikesh/front-row-seats-at-ganga-aarti-triveni-ghat',
  'Jim corbett': 'https://www.bucketlistt.com/jim-corbett/jim-corbett-bungee-himalayan-bungee',
  'Skywing adventure': 'https://www.bucketlistt.com/mussoorie/paragliding-with-skywing-adventure',
  'High Fly Adventure': 'https://www.bucketlistt.com/mussoorie/high-fly-adventure',
  'HAP- Hikers Adventure Park': 'https://www.bucketlistt.com/rishikesh/hap-hikers-adventure-park',
  'Kanatal Outdoors': 'https://www.bucketlistt.com/mussoorie/kanatal-outdoors',
  Jaipur: 'https://www.bucketlistt.com/jaipur',
  'Hathi Gaon (Elephant Village)': 'https://www.bucketlistt.com/jaipur/hathi-gaon-elephant-village',
  'Jhalana Leopard Safari': 'https://www.bucketlistt.com/jaipur/jhalana-leopard-safari',
  'Ranthambore Safari': 'https://www.bucketlistt.com/jaipur/ranthambore-safari',
  'Mount Abu': 'https://www.bucketlistt.com/mount-abu/skydive-india-sky-diving-at-mount-abu',
  'Jawai Safari': 'https://www.bucketlistt.com/jaipur/jawai-safari',
  'Splash Bungy': 'https://www.bucketlistt.com/rishikesh/splash-bungy',
  'Himalayan Bungee': 'https://www.bucketlistt.com/rishikesh/himalayan-bungee',
  'Dronecraft River rafting': 'https://www.bucketlistt.com/rishikesh/dronecraft-river-rafting',
  "Maa Ganga Bungee: India's Highest Bungy Jump": 'https://www.bucketlistt.com/rishikesh/maa-ganga-bungee-indias-highest-bungy-jump',
  'Jumpin Heights': 'https://www.bucketlistt.com/rishikesh/jumpin-heights',
  'Thrill Factory - Bungee & more': 'https://www.bucketlistt.com/rishikesh/thrill-factory-bungee-more',
  'Zip Line Over Ganga': 'https://www.bucketlistt.com/rishikesh/zip-line-over-ganga',
  Rishikesh: 'https://www.bucketlistt.com/rishikesh',
  Haridwar: 'https://www.bucketlistt.com/rishikesh/paramotoring/paramotoring-haridwar-expedition-flight-6070-mins',
  'Tehri Water Sports': 'https://www.bucketlistt.com/tehri/tehri-water-sports',
};

const ACTIVITY_URL_MAP = {
  'Front Row Seats at Ganga Aarti (Triveni ghat)': 'https://www.bucketlistt.com/rishikesh/front-row-seats-at-ganga-aarti-triveni-ghat',
  'Jim corbett Bungee (Himalayan Bungee)': 'https://www.bucketlistt.com/jim-corbett/jim-corbett-bungee-himalayan-bungee',
  'Paragliding with skywing adventure': 'https://www.bucketlistt.com/mussoorie/paragliding-with-skywing-adventure',
  'Skywing- Bungee Jump': 'https://www.bucketlistt.com/mussoorie/skywing-bungee-jump',
  'Jaipur Heritage Tour': 'https://www.bucketlistt.com/jaipur/jaipur-heritage-tour',
  'The Jaipur Cycle Tour': 'https://www.bucketlistt.com/jaipur/the-jaipur-cycle-tour',
  'ATV Ride - Jaipur': 'https://www.bucketlistt.com/jaipur/atv-ride-jaipur',
  'Hot Air Balloon - Jaipur': 'https://www.bucketlistt.com/jaipur/hot-air-balloon-jaipur',
  'Jaipur Tuk-Tuk Ride': 'https://www.bucketlistt.com/jaipur/jaipur-tuk-tuk-ride',
  'Jaipur Handloom Experience': 'https://www.bucketlistt.com/jaipur/jaipur-handloom-experience',
  'Jaipur Handloom Experience + Village Tour & Lunch': 'https://www.bucketlistt.com/jaipur/jaipur-handloom-experience/jaipur-handloom-experience-village-tour-lunch',
  'Jaipur Tuk-Tuk Ride - Full day': 'https://www.bucketlistt.com/jaipur/jaipur-tuk-tuk-ride/jaipur-tuk-tuk-ride-full-day',
  'Private Full-Day Jaipur Heritage Tour': 'https://www.bucketlistt.com/jaipur/jaipur-heritage-tour/private-full-day-jaipur-heritage-tour',
  'Nahargarh Fort Cycling Tour – Jaipur': 'https://www.bucketlistt.com/jaipur/the-jaipur-cycle-tour/nahargarh-fort-cycling-tour-jaipur',
  'The Royal Jaipur Experience | 2 Days - Jaipur': 'https://www.bucketlistt.com/jaipur/jaipur-heritage-tour/the-royal-jaipur-experience-2-days-jaipur',
  'Short Ride - Hathi Gaon Elephant Ride': 'https://www.bucketlistt.com/jaipur/hathi-gaon-elephant-village/short-ride-hathi-gaon-elephant-ride',
  'Long Ride - Hathi Gaon Elephant Ride': 'https://www.bucketlistt.com/jaipur/hathi-gaon-elephant-village/long-ride-hathi-gaon-elephant-ride',
  'Indian guest - Jhalana Leopard Safari': 'https://www.bucketlistt.com/jaipur/jhalana-leopard-safari/indian-guest-jhalana-leopard-safari',
  'Foreign guest - Jhalana Leopard Safari': 'https://www.bucketlistt.com/jaipur/jhalana-leopard-safari/foreign-guest-jhalana-leopard-safari',
  'Skydive India - Sky diving at Mount Abu': 'https://www.bucketlistt.com/mount-abu/skydive-india-sky-diving-at-mount-abu',
  'Splash Bungee (109M)': 'https://www.bucketlistt.com/rishikesh/splash-bungy/109m-water-splash-bungee',
  'Zipline over Ganga (800M)': 'https://www.bucketlistt.com/rishikesh/zip-line-over-ganga/zipline-over-ganga-800m',
  'Bike Rental Rishikesh': 'https://www.bucketlistt.com/rishikesh/bike-rental-rishikesh',
  'Paramotoring- Rishikesh Expedition Flight (60–70 mins)': 'https://www.bucketlistt.com/rishikesh/paramotoring/paramotoring-rishikesh-expedition-flight-6070-mins',
  'Paramotoring- Haridwar Expedition Flight (60–70 mins)': 'https://www.bucketlistt.com/rishikesh/paramotoring/paramotoring-haridwar-expedition-flight-6070-mins',
  '12KM - Dronecraft River rafting': 'https://www.bucketlistt.com/rishikesh/dronecraft-river-rafting/12km-dronecraft-river-rafting',
  '16KM - Dronecraft River rafting': 'https://www.bucketlistt.com/rishikesh/dronecraft-river-rafting/16km-dronecraft-river-rafting',
  '26KM - Dronecraft River rafting': 'https://www.bucketlistt.com/rishikesh/dronecraft-river-rafting/26km-dronecraft-river-rafting',
  'Maa Ganga Bungee (With Free Full Length Video)': 'https://www.bucketlistt.com/rishikesh/maa-ganga-bungee-indias-highest-bungy-jump/maa-ganga-bungee-with-free-full-length-video',
  'Roof Top Bungy - Maa Ganga (With Free Full Length Video)': 'https://www.bucketlistt.com/rishikesh/maa-ganga-bungee-indias-highest-bungy-jump/roof-top-bungy-maa-ganga-with-free-full-length-video',
  'Add On: Go Pro Video (Himalayan Bungee) – Rishikesh': 'https://www.bucketlistt.com/rishikesh/himalayan-bungee/add-on-go-pro-video-himalayan-bungee-rishikesh',
  'Add On: Drone Video (Himalayan Bungee) – Rishikesh': 'https://www.bucketlistt.com/rishikesh/himalayan-bungee/add-on-drone-video-himalayan-bungee-rishikesh',
};

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Known parent paths on bucketlistt.com for places with many sub-activities
const PLACE_SUBPAGE_PREFIX = {
  'High Fly Adventure': 'https://www.bucketlistt.com/mussoorie/high-fly-adventure',
  'HAP- Hikers Adventure Park': 'https://www.bucketlistt.com/rishikesh/hap-hikers-adventure-park',
  'Kanatal Outdoors': 'https://www.bucketlistt.com/mussoorie/kanatal-outdoors',
  'Ranthambore Safari': 'https://www.bucketlistt.com/jaipur/ranthambore-safari',
  'Jawai Safari': 'https://www.bucketlistt.com/jaipur/jawai-safari',
};

export function getPlaceBookingUrl(placeName) {
  const base = PLACE_URL_MAP[placeName] || 'https://www.bucketlistt.com';
  return withReferral(base);
}

export function getActivityBookingUrl(placeName, activityName) {
  if (ACTIVITY_URL_MAP[activityName]) {
    return withReferral(ACTIVITY_URL_MAP[activityName]);
  }
  if (activityName === placeName && PLACE_URL_MAP[placeName]) {
    return withReferral(PLACE_URL_MAP[placeName]);
  }
  const prefix = PLACE_SUBPAGE_PREFIX[placeName];
  if (prefix) {
    // Only use slugified child URL for verified multi-activity sub-routes; otherwise fallback to place URL
    const slug = slugify(activityName);
    if (slug && !activityName.includes('360°')) {
      return withReferral(`${prefix}/${slug}`);
    }
  }
  return getPlaceBookingUrl(placeName);
}
