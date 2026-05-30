// Characters that need emoji mappings (approximately 50 total)
const ENCODABLE_CHARS = [
  // Base letters (26)
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  // French/Spanish accented letters (~14 unique)
  'À', 'Â', 'Á', 'Ç', 'É', 'È', 'Ê', 'Ë', 'Í', 'Î', 'Ï', 'Ñ', 'Ó', 'Ô', 'Ù', 'Û', 'Ú', 'Ü', 'Œ',
  // Numerals (10)
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
];

// 55+ food-themed emojis
const FOOD_EMOJIS = [
  // Fruits (15)
  "🍎", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🍒", "🍑", "🥭",
  "🍍", "🥥", "🥝", "🫐", "🍈",
  // Vegetables (12)
  "🍅", "🥑", "🥕", "🌽", "🥦", "🧄", "🧅", "🥒", "🥬", "🫑",
  "🥔", "🍆",
  // Fast food & meals (12)
  "🍕", "🍔", "🍟", "🌭", "🥪", "🌮", "🌯", "🥙", "🧆", "🍜",
  "🍝", "🍱",
  // Desserts & sweets (12)
  "🍩", "🍪", "🎂", "🍰", "🧁", "🍦", "🍫", "🍬", "🍭", "🥧",
  "🍮", "🍡",
  // Breakfast & bakery (8)
  "🥐", "🥖", "🥨", "🧀", "🥚", "🍳", "🥓", "🥞",
  // Drinks & misc (6)
  "🥤", "🧃", "🍵", "🍯", "🍿", "🧈"
];

// 55+ animal-themed emojis
const ANIMAL_EMOJIS = [
  // Mammals (20)
  "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯",
  "🦁", "🐮", "🐷", "🐵", "🐺", "🐗", "🐴", "🦄", "🦓", "🦒",
  // Birds (10)
  "🐔", "🐧", "🐦", "🐤", "🦆", "🦅", "🦉", "🦜", "🦩", "🦚",
  // Sea creatures (10)
  "🐸", "🐙", "🦑", "🦐", "🦀", "🐡", "🐠", "🐟", "🐬", "🐳",
  // Insects & small creatures (8)
  "🐝", "🐛", "🦋", "🐌", "🐞", "🐜", "🦗", "🪲",
  // Reptiles & others (10)
  "🐢", "🐍", "🦎", "🐊", "🦈", "🦔", "🦘", "🦡", "🦦", "🦥",
  // Additional (2)
  "🐿️", "🦇"
];

// Other mixed emojis (one flower, one star, no masks/dice/target/wheat)
const OTHER_EMOJIS = [
  "🌸",  // one flower
  "⭐",  // one star
  "🌈", "🎵", "🎁", "🎨", "🎈", "🎹", "🎮", "🚀",
  "⚡", "🔔", "💎", "🏆", "🎀", "🌙", "☀️", "🔥", "💧", "🍀",
  "🎪", "🎠", "🎡", "🎢"
];

// Combined pool of all approved emojis
const ALL_EMOJIS = [...FOOD_EMOJIS, ...ANIMAL_EMOJIS, ...OTHER_EMOJIS];

// Fisher-Yates shuffle for better randomization
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Generate cipher at runtime by shuffling emoji pool
function generateCipher(category) {
  let pool;
  switch (category) {
    case 'food':
      pool = FOOD_EMOJIS;
      break;
    case 'animals':
      pool = ANIMAL_EMOJIS;
      break;
    default:
      pool = ALL_EMOJIS;
  }
  
  const shuffled = shuffleArray(pool);
  const mapping = {};
  
  ENCODABLE_CHARS.forEach((char, index) => {
    mapping[char] = shuffled[index % shuffled.length];
  });
  
  return mapping;
}

// Check if a character should be encoded (letter, accented letter, or numeral)
function isEncodableChar(char) {
  const upperChar = char.toUpperCase();
  return ENCODABLE_CHARS.includes(upperChar);
}

// Get the emoji for a character using the given cipher
function encodeChar(char, cipher) {
  const upperChar = char.toUpperCase();
  return cipher[upperChar] || char;
}
