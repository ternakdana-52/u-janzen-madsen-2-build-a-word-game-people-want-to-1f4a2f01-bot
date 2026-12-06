// The forge book: every real compound word the game knows, as its two parts.
// A forge is the first part followed by the second part, in this order:
// SUN + FLOWER = SUNFLOWER. The reverse order is not a word, and the game
// says so when a player tries it. Parts repeat across words on purpose:
// a part you just forged can chain into the next forge.
export const COMPOUNDS = [
  ['SUN', 'FLOWER'], ['SUN', 'SHINE'], ['SUN', 'SET'], ['SUN', 'RISE'],
  ['SUN', 'GLASSES'], ['MOON', 'LIGHT'], ['MOON', 'SHINE'], ['STAR', 'FISH'],
  ['STAR', 'LIGHT'], ['FIRE', 'FLY'], ['FIRE', 'WORK'], ['FIRE', 'HOUSE'],
  ['FIRE', 'MAN'], ['WATER', 'FALL'], ['WATER', 'MELON'], ['WATER', 'PROOF'],
  ['RAIN', 'BOW'], ['RAIN', 'COAT'], ['RAIN', 'DROP'], ['SNOW', 'MAN'],
  ['SNOW', 'FLAKE'], ['SNOW', 'BALL'], ['SEA', 'SHORE'], ['SEA', 'FOOD'],
  ['SEA', 'SHELL'], ['SEA', 'HORSE'], ['BUTTER', 'FLY'], ['BUTTER', 'CUP'],
  ['BASKET', 'BALL'], ['BASE', 'BALL'], ['FOOT', 'BALL'], ['FOOT', 'PRINT'],
  ['FOOT', 'STEP'], ['HAND', 'SHAKE'], ['HAND', 'BAG'], ['HAND', 'BOOK'],
  ['BOOK', 'MARK'], ['BOOK', 'SHOP'], ['BOOK', 'WORM'], ['CUP', 'CAKE'],
  ['PAN', 'CAKE'], ['TEA', 'CUP'], ['TEA', 'POT'], ['KEY', 'BOARD'],
  ['KEY', 'CHAIN'], ['DOOR', 'BELL'], ['DOOR', 'STEP'], ['DOOR', 'MAN'],
  ['BED', 'ROOM'], ['BATH', 'ROOM'], ['BATH', 'TUB'], ['TOOTH', 'BRUSH'],
  ['TOOTH', 'PASTE'], ['HAIR', 'BRUSH'], ['HAIR', 'CUT'], ['EGG', 'PLANT'],
  ['EGG', 'SHELL'], ['MILK', 'SHAKE'], ['MILK', 'MAN'], ['POP', 'CORN'],
  ['HOT', 'DOG'], ['HOT', 'HOUSE'], ['GREEN', 'HOUSE'], ['BLACK', 'BERRY'],
  ['BLACK', 'BOARD'], ['BLACK', 'BIRD'], ['BLUE', 'BERRY'], ['BLUE', 'BIRD'],
  ['STRAW', 'BERRY'], ['GRAPE', 'FRUIT'], ['GRAPE', 'VINE'], ['APPLE', 'SAUCE'],
  ['PINE', 'APPLE'], ['GRAND', 'MOTHER'], ['GRAND', 'FATHER'], ['GRAND', 'CHILD'],
  ['SIDE', 'WALK'], ['SIDE', 'LINE'], ['BACK', 'PACK'], ['BACK', 'BONE'],
  ['BACK', 'YARD'], ['BACK', 'DOOR'], ['DOWN', 'POUR'], ['DOWN', 'STAIRS'],
  ['DOWN', 'TOWN'], ['UP', 'STAIRS'], ['UP', 'TOWN'], ['OUT', 'SIDE'],
  ['OUT', 'DOOR'], ['IN', 'SIDE'], ['IN', 'DOOR'], ['OVER', 'COAT'],
  ['UNDER', 'WEAR'], ['UNDER', 'GROUND'], ['HIGH', 'WAY'], ['HIGH', 'LIGHT'],
  ['AIR', 'PORT'], ['AIR', 'PLANE'], ['SPACE', 'SHIP'], ['SPACE', 'SUIT'],
  ['TIME', 'TABLE'], ['DAY', 'LIGHT'], ['DAY', 'DREAM'], ['NIGHT', 'MARE'],
  ['LIGHT', 'HOUSE'], ['WORK', 'SHOP'], ['HOME', 'WORK'], ['HOME', 'TOWN'],
  ['HOME', 'MADE'], ['PLAY', 'GROUND'], ['PLAY', 'TIME'], ['BIRTH', 'DAY'],
  ['EARTH', 'QUAKE'], ['WORM', 'HOLE'], ['CAT', 'FISH'], ['DOG', 'HOUSE'],
  ['DOG', 'WOOD'], ['HORSE', 'SHOE'], ['HORSE', 'FLY'], ['LADY', 'BUG'],
  ['LADY', 'FINGER'], ['JELLY', 'FISH'], ['JELLY', 'BEAN'], ['BEAN', 'BAG'],
  ['BEAN', 'STALK'], ['CORN', 'FIELD'], ['CORN', 'FLAKE'], ['OAT', 'MEAL'],
  ['PEA', 'NUT'], ['COCO', 'NUT'], ['CHEESE', 'CAKE'], ['CHEESE', 'BURGER'],
  ['HAM', 'BURGER'], ['SAND', 'WICH'], ['SAND', 'BOX'], ['SAND', 'CASTLE'],
  ['GOLD', 'FISH'], ['PAPER', 'BACK'], ['PAPER', 'CLIP'],
];

// Pieces that forge into nothing at all. They clog the rack on purpose:
// spotting the live pairs among the duds is half the game.
export const DECOYS = [
  'ZEBRA', 'PIANO', 'BANJO', 'TIGER', 'LION', 'ROBOT', 'DONUT', 'MONKEY',
  'PANDA', 'KOALA', 'VELVET', 'MARBLE', 'SATIN', 'DENIM', 'BRASS', 'IVORY',
  'PEARL', 'AMBER', 'CORAL', 'OPAL', 'JADE', 'RUBY', 'EMERALD', 'SAPPHIRE',
  'TOPAZ', 'ONYX', 'QUARTZ', 'GUITAR', 'CAMEL',
];

/** 'SUN+FLOWER' -> 'SUNFLOWER', for the forge lookup. */
export function forgeKey(first, second) {
  return `${first}+${second}`;
}

/** A Map from 'FIRST+SECOND' to the forged word, built once. */
export function buildForgeBook() {
  const book = new Map();
  for (const [first, second] of COMPOUNDS) book.set(forgeKey(first, second), first + second);
  return book;
}
