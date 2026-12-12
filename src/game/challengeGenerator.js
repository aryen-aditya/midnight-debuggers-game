// Generates cooperative friend-group vibe prompts and mini-quizzes
// keyed to real activities from destinations.js.

export function buildLandmarkChallenge(destination, landmark) {
  const landmarkCount = Math.max(2, destination.mapLandmarks?.length || 4);
  const sparkReward = Math.max(25, Math.ceil(100 / landmarkCount));
  const lower = landmark.name.toLowerCase();

  let type = 'Vibe Check';
  let prompt = `Crew check-in at ${landmark.name}: what's the squad's game plan?`;
  let options = [
    'Full send — everyone together!',
    'Nominate the bravest friend to go first',
    'Capture the reaction video first',
    'Warm up with chai, then dive in',
  ];

  if (lower.includes('bungee') || lower.includes('bungy') || lower.includes('swing') || lower.includes('scad')) {
    type = 'Adrenaline Vibe';
    prompt = `Standing at the edge of ${landmark.name} in ${destination.place} — who jumps first?`;
    options = [
      'Me! Countdown from 3 right now',
      'Rock-paper-scissors loser goes first',
      'Tandem / back-to-back hype squad',
      'Let the GoPro roll and send it',
    ];
  } else if (lower.includes('rafting') || lower.includes('water') || lower.includes('jet ski') || lower.includes('boat')) {
    type = 'River Crew Quiz';
    prompt = `Before hitting the water at ${landmark.name}, what's the #1 golden rule for the crew?`;
    options = [
      'Helmet & life-jacket buckled tight, paddles ready',
      'Front row takes the biggest splash',
      'Listen to the river guide’s commands together',
      'All of the above — safety & hype!',
    ];
  } else if (lower.includes('safari') || lower.includes('leopard') || lower.includes('elephant')) {
    type = 'Safari Spotter';
    prompt = `Spotting wildlife at ${landmark.name} — how does the crew keep the luck high?`;
    options = [
      'Whisper mode & binoculars ready at dawn',
      'Eyes on the ridge lines and waterholes',
      'Zero flash photography, respect the wild',
      'Teamwork: everyone watches a different angle',
    ];
  } else if (lower.includes('zip') || lower.includes('sky') || lower.includes('para') || lower.includes('balloon')) {
    type = 'Sky High Vote';
    prompt = `Taking off at ${landmark.name} — what's the soundtrack in your head?`;
    options = [
      'Pure wind & mountain silence',
      'Main-character Bollywood anthem',
      'Screaming with laughter the whole way',
      'Scenic photo-op mode activated',
    ];
  }

  return {
    id: `${landmark.id}-${Date.now()}`,
    landmarkId: landmark.id,
    landmarkName: landmark.name,
    bookingUrl: landmark.bookingUrl,
    type,
    prompt,
    options,
    sparkReward,
  };
}
