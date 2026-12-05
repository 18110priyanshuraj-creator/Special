(function () {
  'use strict';
  // Extension API supplied by the existing Lilly WebGL renderer.
  const app = window.__BOTANICAL_APP__;
  if (!app) throw new Error('Botanical renderer API was not initialized.');
  const {
    rand, rnd, clamp, smooth, mix3, norm, cross, frame, petalSurface, put,
    seedRng, addStem, addLeaf, addConnections, FLOWER_META, FLOWER_KEYS
  } = app;
  let PTS, HAIR, FIL, CONN, surfSamples;
  function refreshCatalogBuffers() {
    PTS = app.PTS; HAIR = app.HAIR; FIL = app.FIL; CONN = app.CONN;
    surfSamples = app.surfSamples;
  }
  const TAU = Math.PI * 2;
  const LIGHT = app.LIGHT;

// 100-species procedural flower catalogue. Each entry has its own morphology and palette.
const CATALOG_PALETTES = {
  rose:[[0.78,0.04,0.17],[0.98,0.42,0.55],[1.0,0.88,0.9],[0.34,0.01,0.06],[0.72,0.18,0.3]],
  lotus:[[0.86,0.3,0.48],[1,0.72,0.8],[1,0.94,0.88],[0.42,0.08,0.2],[0.96,0.58,0.68]],
  marigold:[[0.88,0.22,0.02],[1,0.68,0.08],[1,0.9,0.34],[0.36,0.06,0.01],[0.98,0.48,0.04]],
  sunflower:[[0.9,0.48,0.02],[1,0.82,0.12],[1,0.95,0.5],[0.22,0.08,0.02],[0.98,0.68,0.06]],
  jasmine:[[0.78,0.82,0.66],[1,0.98,0.88],[1,1,0.98],[0.32,0.42,0.24],[0.9,0.94,0.78]],
  hibiscus:[[0.72,0.02,0.12],[0.98,0.18,0.28],[1,0.72,0.72],[0.28,0.01,0.08],[1,0.5,0.34]],
  tulip:[[0.78,0.06,0.12],[0.98,0.3,0.32],[1,0.84,0.7],[0.28,0.02,0.06],[0.94,0.54,0.36]],
  lily:[[0.78,0.06,0.25],[0.98,0.42,0.62],[1,0.9,0.93],[0.3,0.01,0.1],[0.9,0.74,0.34]],
  orchid:[[0.38,0.12,0.64],[0.74,0.5,0.92],[0.96,0.88,1],[0.16,0.04,0.3],[0.94,0.68,0.82]],
  carnation:[[0.76,0.12,0.34],[0.98,0.52,0.66],[1,0.9,0.92],[0.32,0.02,0.12],[0.9,0.36,0.52]],
  chrysanthemum:[[0.88,0.38,0.04],[1,0.74,0.18],[1,0.94,0.6],[0.3,0.07,0.01],[0.96,0.54,0.12]],
  dahlia:[[0.54,0.04,0.38],[0.88,0.18,0.62],[1,0.68,0.88],[0.18,0.01,0.15],[0.96,0.42,0.72]],
  daisy:[[0.86,0.82,0.72],[1,1,0.96],[1,0.92,0.22],[0.32,0.22,0.04],[0.96,0.84,0.32]],
  zinnia:[[0.82,0.04,0.42],[1,0.3,0.54],[1,0.82,0.82],[0.26,0.01,0.18],[0.96,0.56,0.66]],
  petunia:[[0.3,0.08,0.62],[0.64,0.34,0.88],[0.94,0.86,1],[0.12,0.02,0.26],[0.78,0.5,0.88]],
  bougainvillea:[[0.64,0.02,0.48],[0.96,0.28,0.72],[1,0.78,0.9],[0.2,0.01,0.16],[0.98,0.5,0.76]],
  periwinkle:[[0.18,0.26,0.72],[0.42,0.58,0.96],[0.9,0.94,1],[0.06,0.1,0.35],[0.62,0.72,1]],
  water:[[0.78,0.38,0.58],[1,0.8,0.84],[1,0.98,0.88],[0.28,0.08,0.18],[0.98,0.68,0.72]],
  parijat:[[0.94,0.86,0.68],[1,0.98,0.9],[1,1,1],[0.4,0.2,0.06],[1,0.55,0.16]],
  plumeria:[[0.92,0.78,0.3],[1,0.96,0.72],[1,1,0.94],[0.42,0.16,0.04],[1,0.84,0.42]],
  lavender:[[0.32,0.18,0.68],[0.58,0.44,0.9],[0.9,0.84,1],[0.1,0.04,0.32],[0.78,0.68,0.96]],
  tuberose:[[0.8,0.82,0.7],[1,0.98,0.86],[1,1,1],[0.28,0.3,0.18],[0.92,0.9,0.72]],
  gardenia:[[0.78,0.76,0.62],[1,0.98,0.86],[1,1,0.98],[0.3,0.26,0.18],[0.92,0.9,0.76]],
  sweetpea:[[0.58,0.18,0.62],[0.88,0.56,0.86],[1,0.88,0.96],[0.18,0.04,0.24],[0.92,0.65,0.9]],
  honeysuckle:[[0.92,0.58,0.16],[1,0.86,0.48],[1,0.96,0.78],[0.34,0.1,0.02],[1,0.72,0.32]],
  magnolia:[[0.74,0.5,0.58],[0.96,0.78,0.82],[1,0.94,0.9],[0.32,0.12,0.18],[0.94,0.7,0.78]],
  dandelion:[[0.82,0.52,0.04],[1,0.84,0.18],[1,0.96,0.48],[0.28,0.13,0.01],[0.96,0.7,0.12]],
  poppy:[[0.72,0.02,0.06],[0.98,0.18,0.16],[1,0.7,0.56],[0.18,0.01,0.02],[0.86,0.34,0.22]],
  bluebell:[[0.24,0.32,0.72],[0.5,0.66,0.96],[0.9,0.94,1],[0.08,0.12,0.36],[0.68,0.76,1]],
  buttercup:[[0.84,0.56,0.04],[1,0.86,0.14],[1,0.98,0.6],[0.3,0.16,0.02],[0.98,0.72,0.08]],
  foxglove:[[0.48,0.22,0.66],[0.78,0.56,0.9],[0.98,0.9,1],[0.16,0.06,0.28],[0.92,0.72,0.96]],
  primrose:[[0.9,0.68,0.1],[1,0.9,0.42],[1,0.98,0.78],[0.34,0.18,0.02],[0.98,0.78,0.22]],
  pansy:[[0.26,0.08,0.58],[0.68,0.3,0.78],[1,0.82,0.62],[0.08,0.02,0.22],[0.9,0.66,0.78]],
  cosmos:[[0.72,0.08,0.4],[0.98,0.4,0.62],[1,0.84,0.88],[0.2,0.02,0.12],[0.94,0.58,0.72]],
  morningglory:[[0.12,0.24,0.72],[0.42,0.54,0.96],[0.94,0.88,1],[0.04,0.08,0.3],[0.76,0.7,1]],
  snapdragon:[[0.76,0.14,0.38],[0.96,0.48,0.68],[1,0.88,0.94],[0.24,0.02,0.12],[0.94,0.64,0.78]],
  gulmohar:[[0.82,0.14,0.04],[1,0.42,0.08],[1,0.82,0.32],[0.3,0.02,0.01],[0.98,0.66,0.18]],
  amaltas:[[0.86,0.56,0.04],[1,0.82,0.12],[1,0.96,0.48],[0.28,0.14,0.01],[0.98,0.72,0.08]],
  palash:[[0.86,0.12,0.01],[1,0.38,0.04],[1,0.78,0.22],[0.28,0.02,0],[0.98,0.52,0.08]],
  jacaranda:[[0.28,0.18,0.62],[0.58,0.46,0.86],[0.9,0.86,1],[0.08,0.04,0.24],[0.76,0.66,0.94]],
  sakura:[[0.88,0.5,0.66],[1,0.82,0.88],[1,0.96,0.94],[0.34,0.12,0.2],[1,0.72,0.82]],
  rhododendron:[[0.72,0.06,0.36],[0.96,0.34,0.62],[1,0.84,0.9],[0.24,0.02,0.12],[0.94,0.6,0.78]],
  oleander:[[0.86,0.32,0.52],[1,0.72,0.8],[1,0.94,0.94],[0.34,0.08,0.16],[0.98,0.58,0.72]],
  ixora:[[0.78,0.04,0.12],[1,0.3,0.16],[1,0.72,0.42],[0.28,0.01,0.04],[0.98,0.52,0.24]],
  peony:[[0.72,0.12,0.4],[0.96,0.48,0.68],[1,0.88,0.9],[0.24,0.02,0.12],[0.94,0.66,0.8]],
  hydrangea:[[0.2,0.38,0.82],[0.48,0.68,0.98],[0.9,0.96,1],[0.04,0.1,0.34],[0.66,0.8,1]],
  daffodil:[[0.82,0.64,0.08],[1,0.9,0.2],[1,0.98,0.68],[0.28,0.18,0.02],[0.98,0.78,0.12]],
  iris:[[0.24,0.16,0.68],[0.58,0.5,0.92],[0.94,0.9,1],[0.06,0.04,0.24],[0.92,0.72,0.32]],
  geranium:[[0.72,0.06,0.24],[0.98,0.34,0.5],[1,0.84,0.9],[0.26,0.01,0.08],[0.9,0.56,0.64]],
  begonia:[[0.78,0.18,0.38],[1,0.5,0.62],[1,0.88,0.9],[0.28,0.04,0.1],[0.94,0.64,0.7]],
  azalea:[[0.76,0.06,0.34],[1,0.4,0.64],[1,0.88,0.94],[0.22,0.01,0.1],[0.96,0.66,0.82]],
  camellia:[[0.72,0.04,0.22],[0.98,0.32,0.48],[1,0.84,0.9],[0.22,0.01,0.06],[0.96,0.62,0.72]],
  freesia:[[0.82,0.58,0.08],[1,0.88,0.32],[1,0.98,0.76],[0.32,0.16,0.02],[0.98,0.76,0.22]],
  gladiolus:[[0.66,0.12,0.46],[0.96,0.42,0.76],[1,0.86,0.94],[0.2,0.02,0.12],[0.92,0.62,0.84]],
  hyacinth:[[0.32,0.2,0.7],[0.68,0.54,0.94],[0.96,0.9,1],[0.08,0.04,0.28],[0.84,0.74,1]],
  crocus:[[0.42,0.22,0.68],[0.78,0.58,0.92],[1,0.9,0.74],[0.12,0.04,0.24],[0.96,0.7,0.26]],
  snowdrop:[[0.72,0.82,0.72],[1,1,0.96],[1,1,1],[0.22,0.34,0.22],[0.84,0.92,0.76]],
  anemone:[[0.42,0.06,0.5],[0.84,0.32,0.72],[1,0.82,0.88],[0.12,0.01,0.16],[0.92,0.62,0.8]],
  ranunculus:[[0.86,0.22,0.24],[1,0.58,0.5],[1,0.9,0.82],[0.3,0.02,0.04],[0.96,0.7,0.62]],
  aster:[[0.46,0.2,0.72],[0.76,0.56,0.94],[1,0.92,1],[0.12,0.04,0.28],[0.9,0.74,1]],
  susan:[[0.78,0.42,0.04],[1,0.78,0.1],[1,0.94,0.42],[0.16,0.06,0.01],[0.9,0.62,0.08]],
  coneflower:[[0.54,0.06,0.28],[0.88,0.22,0.48],[1,0.72,0.78],[0.18,0.01,0.08],[0.94,0.54,0.66]],
  forgetmenot:[[0.18,0.38,0.82],[0.48,0.68,1],[0.98,0.96,0.84],[0.04,0.1,0.32],[0.74,0.84,1]],
  valley:[[0.78,0.82,0.68],[1,1,0.9],[1,1,1],[0.24,0.32,0.18],[0.9,0.94,0.76]],
  wisteria:[[0.48,0.24,0.72],[0.76,0.56,0.9],[0.98,0.9,1],[0.12,0.04,0.28],[0.9,0.76,0.96]],
  clematis:[[0.28,0.12,0.58],[0.64,0.42,0.84],[1,0.82,0.88],[0.08,0.02,0.2],[0.92,0.66,0.78]],
  passion:[[0.38,0.18,0.72],[0.72,0.5,0.94],[1,0.88,0.72],[0.1,0.03,0.24],[0.96,0.66,0.42]],
  bird:[[0.96,0.28,0.02],[1,0.62,0.04],[0.16,0.52,0.72],[0.28,0.04,0.01],[1,0.84,0.14]],
  anthurium:[[0.62,0.02,0.12],[0.92,0.08,0.2],[1,0.48,0.5],[0.2,0.01,0.04],[1,0.72,0.18]],
  peace:[[0.72,0.78,0.64],[1,1,0.92],[1,1,1],[0.24,0.34,0.18],[0.88,0.92,0.72]],
  calla:[[0.8,0.76,0.62],[1,0.96,0.84],[1,1,0.96],[0.3,0.22,0.08],[0.94,0.86,0.62]],
  tiger:[[0.86,0.28,0.02],[1,0.62,0.08],[1,0.9,0.54],[0.3,0.04,0.01],[0.82,0.18,0.02]],
  daylily:[[0.86,0.32,0.04],[1,0.72,0.16],[1,0.92,0.56],[0.32,0.06,0.01],[0.96,0.58,0.08]],
  amaryllis:[[0.72,0.04,0.16],[1,0.28,0.36],[1,0.84,0.84],[0.24,0.01,0.04],[0.96,0.62,0.62]],
  cyclamen:[[0.62,0.06,0.28],[0.94,0.36,0.58],[1,0.88,0.94],[0.16,0.01,0.08],[0.96,0.68,0.82]],
  fuchsia:[[0.68,0.02,0.48],[0.96,0.18,0.68],[1,0.82,0.96],[0.18,0.01,0.14],[0.82,0.52,0.88]],
  impatiens:[[0.8,0.08,0.32],[1,0.4,0.62],[1,0.88,0.92],[0.24,0.02,0.1],[0.94,0.64,0.78]],
  lantana:[[0.96,0.4,0.04],[1,0.78,0.12],[1,0.9,0.48],[0.3,0.04,0.01],[0.96,0.52,0.3]],
  verbena:[[0.42,0.16,0.68],[0.76,0.52,0.9],[1,0.86,0.98],[0.12,0.03,0.24],[0.88,0.7,0.96]],
  salvia:[[0.28,0.14,0.58],[0.58,0.4,0.86],[0.92,0.86,1],[0.08,0.02,0.22],[0.82,0.68,0.96]],
  delphinium:[[0.1,0.24,0.72],[0.38,0.58,0.96],[0.86,0.92,1],[0.02,0.06,0.26],[0.68,0.8,1]],
  lupine:[[0.48,0.18,0.72],[0.76,0.5,0.94],[1,0.88,1],[0.12,0.02,0.26],[0.86,0.68,1]],
  hollyhock:[[0.72,0.12,0.38],[0.98,0.48,0.66],[1,0.88,0.94],[0.22,0.02,0.1],[0.92,0.66,0.82]],
  calendula:[[0.86,0.32,0.02],[1,0.72,0.08],[1,0.94,0.48],[0.28,0.04,0],[0.96,0.58,0.06]],
  nasturtium:[[0.88,0.22,0.02],[1,0.58,0.12],[1,0.88,0.48],[0.3,0.04,0],[0.96,0.54,0.16]],
  alyssum:[[0.78,0.8,0.72],[1,1,0.94],[1,1,1],[0.26,0.32,0.22],[0.92,0.94,0.86]],
  ageratum:[[0.36,0.28,0.76],[0.7,0.62,0.94],[0.96,0.94,1],[0.1,0.06,0.26],[0.84,0.8,1]],
  celosia:[[0.68,0.02,0.08],[0.94,0.14,0.18],[1,0.58,0.36],[0.18,0.01,0.02],[0.96,0.46,0.26]],
  gomphrena:[[0.62,0.02,0.44],[0.92,0.18,0.7],[1,0.72,0.88],[0.16,0.01,0.12],[0.98,0.48,0.78]],
  portulaca:[[0.88,0.18,0.3],[1,0.54,0.64],[1,0.9,0.68],[0.28,0.02,0.08],[1,0.78,0.24]],
  balsam:[[0.82,0.08,0.3],[1,0.44,0.62],[1,0.9,0.92],[0.24,0.01,0.08],[0.96,0.68,0.78]],
  canna:[[0.82,0.08,0.06],[1,0.42,0.08],[1,0.86,0.18],[0.28,0.02,0],[0.98,0.68,0.12]],
  crape:[[0.64,0.12,0.48],[0.92,0.42,0.74],[1,0.88,0.96],[0.18,0.02,0.12],[0.9,0.66,0.84]],
  crossandra:[[0.86,0.26,0.04],[1,0.56,0.16],[1,0.9,0.5],[0.28,0.04,0],[0.98,0.68,0.22]],
  kachnar:[[0.72,0.2,0.58],[0.96,0.58,0.82],[1,0.92,0.96],[0.24,0.04,0.16],[0.92,0.72,0.88]],
  kadamba:[[0.88,0.52,0.04],[1,0.82,0.16],[1,0.96,0.58],[0.3,0.12,0.01],[0.98,0.68,0.12]],
  bakul:[[0.78,0.72,0.54],[1,0.96,0.8],[1,1,0.94],[0.28,0.2,0.08],[0.92,0.86,0.64]],
  kutaja:[[0.8,0.76,0.68],[1,0.98,0.9],[1,1,1],[0.28,0.22,0.16],[0.9,0.88,0.76]],
  aparajita:[[0.12,0.22,0.66],[0.34,0.54,0.92],[0.92,0.86,1],[0.02,0.06,0.28],[0.72,0.78,1]],
  brahma:[[0.82,0.78,0.64],[1,0.96,0.84],[1,1,1],[0.26,0.18,0.1],[0.96,0.84,0.62]]
};

for (const [key, p] of Object.entries(CATALOG_PALETTES)) CATALOG_PALETTES[key] = { base:p[0], edge:p[1], center:p[2], dark:p[3], vein:p[4] };

const CATALOG_RAW = `rose|Rose (Gulab)|rosette|rose|28|3|3
lotus|Lotus (Kamal)|water|lotus|24|3|2
marigold|Marigold (Genda)|ray|marigold|24|2|3
sunflower|Sunflower (Surajmukhi)|ray|sunflower|30|2|3
jasmine|Jasmine (Mogra / Chameli)|cluster|jasmine|5|1|2
hibiscus|Hibiscus (Gudhal)|cup|hibiscus|5|1|3
tulip|Tulip|cup|tulip|6|2|3
lily|Lily|lily|lily|6|2|3
orchid|Orchid|orchid|orchid|5|1|3
carnation|Carnation|rosette|carnation|26|3|3
chrysanthemum|Chrysanthemum (Guldaudi)|ray|chrysanthemum|34|3|3
dahlia|Dahlia|rosette|dahlia|32|3|3
daisy|Daisy|ray|daisy|20|1|3
zinnia|Zinnia|rosette|zinnia|22|2|3
petunia|Petunia|trumpet|petunia|5|1|3
bougainvillea|Bougainvillea|cluster|bougainvillea|4|1|2
periwinkle|Periwinkle (Sadabahar)|cup|periwinkle|5|1|3
water-lily|Water Lily (Kumud)|water|water|22|3|2
parijat|Parijat (Night-flowering jasmine)|cluster|parijat|6|1|3
plumeria|Plumeria (Champa / Frangipani)|cup|plumeria|5|1|3
lavender|Lavender|spike|lavender|5|1|3
tuberose|Tuberose (Rajnigandha)|spike|tuberose|6|1|3
gardenia|Gardenia (Gandharaj)|rosette|gardenia|18|2|3
sweet-pea|Sweet Pea|pea|sweetpea|4|1|3
honeysuckle|Honeysuckle|hanging|honeysuckle|5|1|3
magnolia|Magnolia|cup|magnolia|9|1|2
dandelion|Dandelion|ray|dandelion|52|1|2
poppy|Poppy|ray|poppy|5|1|3
bluebell|Bluebell|bell|bluebell|5|1|3
buttercup|Buttercup|cup|buttercup|5|1|3
foxglove|Foxglove|spike|foxglove|5|1|2
primrose|Primrose|cup|primrose|5|1|3
pansy|Pansy|orchid|pansy|5|1|3
cosmos|Cosmos|ray|cosmos|8|1|3
morning-glory|Morning Glory|trumpet|morningglory|5|1|3
snapdragon|Snapdragon|spike|snapdragon|5|1|3
gulmohar|Gulmohar (Royal Poinciana)|cluster|gulmohar|5|1|2
amaltas|Amaltas (Golden Shower)|hanging|amaltas|5|1|2
palash|Palash (Flame of the Forest)|cluster|palash|5|1|3
jacaranda|Jacaranda|cluster|jacaranda|5|1|2
cherry-blossom|Cherry Blossom (Sakura)|cluster|sakura|5|1|3
rhododendron|Rhododendron (Buransh)|cluster|rhododendron|5|1|3
oleander|Oleander (Kaner)|cluster|oleander|5|1|3
ixora|Ixora (Rukmini)|cluster|ixora|4|1|3
peony|Peony|rosette|peony|30|3|3
hydrangea|Hydrangea|cluster|hydrangea|4|1|2
daffodil|Daffodil|trumpet|daffodil|6|1|3
iris|Iris|orchid|iris|6|1|3
geranium|Geranium|cluster|geranium|5|1|3
begonia|Begonia|rosette|begonia|8|2|3
azalea|Azalea|cluster|azalea|5|1|3
camellia|Camellia|rosette|camellia|24|3|3
freesia|Freesia|spike|freesia|6|1|3
gladiolus|Gladiolus|spike|gladiolus|6|1|2
hyacinth|Hyacinth|spike|hyacinth|6|1|3
crocus|Crocus|cup|crocus|6|1|3
snowdrop|Snowdrop|bell|snowdrop|3|1|3
anemone|Anemone|ray|anemone|8|1|3
ranunculus|Ranunculus|rosette|ranunculus|30|4|3
aster|Aster|ray|aster|24|1|3
black-eyed-susan|Black-Eyed Susan|ray|susan|14|1|3
coneflower|Coneflower (Echinacea)|ray|coneflower|16|1|3
forget-me-not|Forget-Me-Not|cluster|forgetmenot|5|1|3
lily-of-the-valley|Lily of the Valley|hanging|valley|4|1|3
wisteria|Wisteria|hanging|wisteria|5|1|2
clematis|Clematis|cup|clematis|6|1|3
passiflora|Passiflora (Passion Flower)|orchid|passion|10|1|3
bird-of-paradise|Bird of Paradise|tropical|bird|3|1|2
anthurium|Anthurium|tropical|anthurium|1|1|3
peace-lily|Peace Lily|tropical|peace|1|1|3
calla-lily|Calla Lily|tropical|calla|1|1|3
tiger-lily|Tiger Lily|lily|tiger|6|2|3
daylily|Daylily|lily|daylily|6|1|3
amaryllis|Amaryllis|lily|amaryllis|6|1|3
cyclamen|Cyclamen|cup|cyclamen|5|1|3
fuchsia|Fuchsia|hanging|fuchsia|4|1|3
impatiens|Impatiens|cup|impatiens|5|1|3
lantana|Lantana|cluster|lantana|5|1|3
verbena|Verbena|cluster|verbena|5|1|3
salvia|Salvia|spike|salvia|5|1|3
delphinium|Delphinium|spike|delphinium|5|1|2
lupine|Lupine|spike|lupine|5|1|2
hollyhock|Hollyhock|spike|hollyhock|5|1|2
calendula|Calendula (Pot Marigold)|ray|calendula|16|2|3
nasturtium|Nasturtium|cup|nasturtium|5|1|3
sweet-alyssum|Sweet Alyssum|cluster|alyssum|4|1|3
ageratum|Ageratum|cluster|ageratum|4|1|3
celosia|Celosia (Cockscomb)|rosette|celosia|28|2|2
gomphrena|Gomphrena (Globe Amaranth)|cluster|gomphrena|4|1|3
portulaca|Portulaca (Moss Rose / Dopahari)|rosette|portulaca|8|2|3
balsam|Balsam (Gulmehendi)|rosette|balsam|12|2|3
canna-lily|Canna Lily|tropical|canna|3|1|3
crape-myrtle|Crape Myrtle (Jarul)|cluster|crape|5|1|3
crossandra|Crossandra (Aboli)|spike|crossandra|5|1|3
kachnar|Kachnar (Orchid Tree)|orchid|kachnar|5|1|3
kadamba|Kadamba|cluster|kadamba|4|1|2
mimusops|Mimusops (Maulsari / Bakul)|cluster|bakul|5|1|3
kutaja|Bitter Oleander (Kutaja)|cluster|kutaja|5|1|3
aparajita|Aparajita (Butterfly Pea)|pea|aparajita|5|1|3
brahma-kamal|Brahma Kamal|water|brahma|24|3|1`;
const FLOWER_CATALOG = CATALOG_RAW.trim().split(/\n/).map((line, index) => {
  const [key, name, form, palette, petals, layers, heads] = line.split('|');
  return { key, name, form, palette, petals: Number(petals), layers: Number(layers), heads: Number(heads), index };
});
if (FLOWER_CATALOG.length !== 100 || new Set(FLOWER_CATALOG.map(f => f.key)).size !== 100 || new Set(FLOWER_CATALOG.map(f => f.name)).size !== 100) {
  throw new Error('The flower catalog must contain exactly 100 unique entries.');
}

function addCatalogPetal(fr, center, L, width, az, pal, style, density = 460) {
  const styleShape = {
    rosette: [0.72,0.68,0.58,0.14], ray: [0.82,0.52,0.22,0.09],
    water: [0.72,0.64,0.48,0.12], cup: [0.46,0.60,0.28,0.10],
    orchid: [0.68,0.56,0.42,0.16], bell: [0.35,0.62,0.24,0.08],
    tropical: [0.42,0.42,0.10,0.06], pea: [0.52,0.62,0.28,0.12]
  }[style] || [0.72,0.62,0.38,0.12];
  const o = {
    L, W: width, az, r0: style === 'ray' ? 0.36 : style === 'rosette' ? 0.02 : 0.035,
    wp1: styleShape[0], wp2: styleShape[1], phi0: styleShape[2],
    a1: style === 'cup' || style === 'bell' ? 0.12 : 0.62,
    a2: style === 'cup' || style === 'bell' ? 0.12 : 0.34,
    tw: rnd(-0.28,0.28), bend: rnd(-0.10,0.10), k: styleShape[3],
    ruf: style === 'rosette' ? 0.10 : 0.055, fr: rnd(10,18), ph: rnd(0,TAU), keel: 0.08
  };
  const S = petalSurface(o);
  for (let i = 0; i < density; i++) {
    const u = Math.pow(rand(), 0.82), v = rnd(-1,1), av = Math.abs(v);
    const P = S.pos(u,v), e = 0.004, Pu = S.pos(u+e,v), Pv = S.pos(u,v+e);
    let nl = norm(cross([Pu[0]-P[0],Pu[1]-P[1],Pu[2]-P[2]],[Pv[0]-P[0],Pv[1]-P[1],Pv[2]-P[2]]));
    const ni = S.inner(u); if (nl[0]*ni[0]+nl[1]*ni[1]+nl[2]*ni[2] < 0) nl = nl.map(x=>-x);
    let n = fr.dir(nl); if (n[2] < 0) n = n.map(x=>-x);
    const mid = mix3(pal.center,pal.base,smooth(0.06,0.72,u));
    const rim = Math.max(smooth(0.72,1,av),smooth(0.84,1,u)*0.72);
    let c = mix3(mid,pal.edge,rim*0.86);
    const rib = 0.5 + 0.5*Math.cos(v*17 + u*3.2);
    c = mix3(c,pal.vein,(1-rib)*0.18);
    const shadow = (1-smooth(0.02,0.26,u))*0.2;
    c = mix3(c,pal.dark,shadow);
    const diff = Math.max(0,n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2]);
    const sh = (0.42+0.76*diff)*(0.64+0.36*smooth(0,0.3,u))*(0.86+0.26*rand());
    const world = fr.pt([center[0]+P[0],center[1]+P[1],center[2]+P[2]]);
    put(PTS,world,c.map(x=>Math.min(1,x*sh)),[0,0,0],rand(),0);
    if(i%34===0) surfSamples.push(world);
  }
  const hairCount = Math.max(12,Math.round(density*0.052));
  for(let i=0;i<hairCount;i++){
    const u=0.16+0.84*Math.pow(rand(),0.78),v=rand()<0.5?-1:1;
    const P=S.pos(u,v),Q=S.pos(Math.min(1.02,u+0.035),v*1.22);
    let d=norm([Q[0]-P[0],Q[1]-P[1],Q[2]-P[2]]);
    d=norm([d[0]+rnd(-0.38,0.38),d[1]+rnd(-0.38,0.38),d[2]+rnd(-0.38,0.38)]);
    const world=fr.pt([center[0]+P[0],center[1]+P[1],center[2]+P[2]]), V=fr.dir(d).map(x=>x*L*rnd(0.025,0.065)), seed=rand();
    put(HAIR,world,pal.edge,V,seed,0); put(HAIR,world,[1,0.98,0.98],V,seed,1);
  }
}

function addCatalogDisc(fr, center, radius, pal, count = 1250) {
  for(let i=0;i<count;i++){
    const t=Math.sqrt(rand()),a=rnd(0,TAU),r=radius*t;
    const p=fr.pt([center[0]+r*Math.cos(a),center[1]+r*Math.sin(a),center[2]+0.08*(1-t*t)]);
    const grain=0.5+0.5*Math.cos(t*74+a*5);
    let c=mix3(pal.dark,pal.center,0.35+0.5*grain);
    if(t>0.75)c=mix3(c,pal.base,smooth(0.75,1,t)*0.75);
    put(PTS,p,c.map(x=>Math.min(1,x*rnd(0.82,1.18))),[0,0,0],rand(),0);
    if(i%36===0)surfSamples.push(p);
  }
}

function addCatalogStamens(fr, center, L, pal, count = 7) {
  for(let k=0;k<count;k++){
    const a=k*TAU/count+rnd(-0.12,0.12), len=L*rnd(0.24,0.43), spread=L*0.10;
    const ca=Math.cos(a),sa=Math.sin(a);
    for(let j=0;j<100;j++){
      const t=rand(),r=spread*t, p=fr.pt([center[0]+ca*r,center[1]+sa*r,center[2]+len*t]);
      put(PTS,p,mix3(pal.vein,pal.center,t),[0,0,0],rand(),0);
    }
    const tip=fr.pt([center[0]+ca*spread,center[1]+sa*spread,center[2]+len]);
    for(let j=0;j<55;j++){
      const a2=rnd(0,TAU),r=L*0.018*Math.sqrt(rand());
      put(PTS,[tip[0]+r*Math.cos(a2),tip[1]+r*Math.sin(a2),tip[2]+rnd(-L*.012,L*.012)],pal.base,[0,0,0],rand(),0);
    }
  }
}

function addCatalogMiniFloret(center, axis, L, pal, petalCount = 4, density = 125) {
  const fr=frame(center,axis), base=rnd(0,TAU);
  for(let i=0;i<petalCount;i++){
    const a=base+i*TAU/petalCount;
    addCatalogPetal(fr,[0,0,0],L,L*0.30,a,pal,'rosette',density);
  }
  const dot=fr.pt([0,0,L*0.025]);
  for(let i=0;i<16;i++){
    const a=rnd(0,TAU),r=L*0.07*Math.sqrt(rand());
    put(PTS,[dot[0]+r*Math.cos(a),dot[1]+r*Math.sin(a),dot[2]+rnd(-L*.012,L*.012)],pal.center,[0,0,0],rand(),0);
  }
}

function addCatalogHead(center, axis, L, cfg, pal) {
  const fr=frame(center,axis), base=rnd(0,TAU), form=cfg.form;
  if(form==='cluster'){
    const n=cfg.petals<=4?30:24, golden=2.3999632;
    for(let i=0;i<n;i++){
      const t=(i+0.5)/n,phi=Math.acos(1-1.78*t),th=i*golden;
      const d=[Math.sin(phi)*Math.cos(th),Math.sin(phi)*Math.sin(th),Math.cos(phi)];
      const p=[d[0]*L*0.82,d[1]*L*0.82,d[2]*L*0.55];
      const wfr=frame(fr.pt(p),fr.dir(d));
      addCatalogMiniFloret(wfr.pt([0,0,0]),fr.dir(d),L*rnd(0.12,0.17),pal,4,105);
    }
    return;
  }
  if(form==='ray'){
    addCatalogDisc(fr,[0,0,0],L*0.31,pal,1650);
    const n=cfg.petals, rayDensity=cfg.petals>=28?250:360;
    for(let layer=0;layer<cfg.layers;layer++)for(let i=0;i<n;i++){
      const a=base+i*TAU/n+(layer?Math.PI/n:0),len=L*(layer?0.68:0.78),w=len*rnd(0.14,0.20);
      addCatalogPetal(fr,[0,0,0],len,w,a,pal,'ray',rayDensity);
    }
    return;
  }
  if(form==='cluster' || form==='spike' || form==='hanging') return;
  if(form==='tropical'){
    addCatalogPetal(fr,[0,0,0],L*1.18,L*0.62,base,pal,'tropical',1050);
    if(cfg.petals>1){addCatalogPetal(fr,[0,0,0],L*0.92,L*0.48,base+Math.PI*0.72,pal,'tropical',750);}
    for(let i=0;i<1100;i++){
      const t=rand(),a=rnd(0,TAU),r=L*(0.045+0.06*t);
      const p=fr.pt([r*Math.cos(a),r*Math.sin(a),L*(0.1+0.75*t)]);
      put(PTS,p,mix3(pal.center,pal.base,t),[0,0,0],rand(),0);
    }
    return;
  }
  if(form==='trumpet'){
    const n=cfg.petals, petals=[];
    for(let i=0;i<n;i++){
      const a=base+i*TAU/n;
      addCatalogPetal(fr,[0,0,0],L*rnd(0.92,1.02),L*0.43,a,pal,'cup',620);
    }
    // A raised trumpet throat and pollen column distinguish funnel-shaped blooms.
    addCatalogDisc(fr,[0,0,L*0.10],L*0.13,pal,360);
    addCatalogStamens(fr,[0,0,L*0.04],L,pal,5);
    return;
  }
  if(form==='orchid'){
    const angles=[0,Math.PI*0.72,Math.PI*1.28,Math.PI*0.36,Math.PI*1.64];
    angles.forEach((a,i)=>addCatalogPetal(fr,[0,0,0],L*(i<3?0.86:0.72),L*(i<3?0.30:0.38),base+a,pal,'orchid',520));
    addCatalogPetal(fr,[0,-L*0.10,L*0.05],L*0.66,L*0.42,base+Math.PI*0.5,pal,'orchid',650);
    addCatalogDisc(fr,[0,0,L*0.04],L*0.10,pal,170);
    return;
  }
  if(form==='pea'){
    addCatalogPetal(fr,[0,0,0],L*0.92,L*0.38,base,pal,'orchid',520);
    addCatalogPetal(fr,[0,0,0],L*0.78,L*0.32,base+Math.PI,pal,'orchid',430);
    addCatalogPetal(fr,[0,0,0],L*0.66,L*0.42,base+Math.PI*0.5,pal,'cup',480);
    addCatalogPetal(fr,[0,0,0],L*0.58,L*0.26,base+Math.PI*1.5,pal,'cup',350);
    addCatalogStamens(fr,[0,0,0],L,pal,3);
    return;
  }
  const layers=form==='rosette'||form==='water'?cfg.layers:form==='lily'?2:1;
  const n=form==='lily'?6:form==='bell'?cfg.petals:cfg.petals;
  for(let layer=0;layer<layers;layer++){
    const factor=layers===1?1:(layer===0?1:0.78-0.08*(layer-1));
    for(let i=0;i<n;i++){
      const a=base+i*TAU/n+(layer%2?Math.PI/n:0);
      const len=L*factor*rnd(0.92,1.06);
      let width=len*(form==='rosette'?0.36:form==='water'?0.27:form==='lily'?0.28:form==='bell'?0.32:0.34);
      if(form==='cup')width=len*0.42;
      addCatalogPetal(fr,[0,0,0],len,width,a,pal,form==='water'?'water':form==='rosette'?'rosette':form==='bell'?'bell':form==='cup'?'cup':'lily',form==='rosette'?(cfg.petals>=24?300:390):420);
    }
  }
  if(form==='ray')addCatalogDisc(fr,[0,0,0],L*0.24,pal,900);
  else addCatalogDisc(fr,[0,0,L*0.025],L*0.14,pal,280);
  addCatalogStamens(fr,[0,0,L*0.02],L,pal,form==='water'?12:7);
}

function buildCatalogFlowerScene(cfg, index) {
  refreshCatalogBuffers();
  const root=[0.02,-2.58,-0.22], pal=CATALOG_PALETTES[cfg.palette]||CATALOG_PALETTES.rose;
  const layouts=[
    {c:[-0.36,0.78,0.12],a:[-0.30,0.22,0.93],L:1.00},
    {c:[0.42,0.42,0.18],a:[0.34,0.14,0.93],L:0.82},
    {c:[-0.12,-0.32,0.20],a:[-0.12,-0.08,0.98],L:0.72},
    {c:[0.72,-0.52,0.10],a:[0.48,-0.14,0.86],L:0.64}
  ];
  if(cfg.form==='spike'){
    const nStalks=3, tops=[[-0.42,1.45,0.08],[0.02,1.72,0.16],[0.44,1.42,0.05]];
    for(let s=0;s<nStalks;s++){
      const top=tops[s],base=[(s-1)*0.16,-0.9,-0.14],ctrl=[top[0]*0.4,-0.1,0.02];
      addStem(top,ctrl,root,0.018,1800,[0.12,0.26,0.1],[0.34,0.5,0.2]);
      const fr=frame(base,norm([top[0]-base[0],top[1]-base[1],top[2]-base[2]]));
      for(let w=0;w<7;w++){
        const t=0.18+w*0.105, p=fr.pt([0,0,t*1.75]), n=(w%2?5:6);
        for(let j=0;j<n;j++){
          const a=j*TAU/n+w*0.42, side=fr.dir([Math.cos(a)*0.22,Math.sin(a)*0.22,0.35]);
          addCatalogMiniFloret(fr.pt([Math.cos(a)*0.10,Math.sin(a)*0.10,t*1.75]),side,0.16*(1-w*0.055),pal,4,105);
        }
      }
    }
  } else if(cfg.form==='hanging'){
    for(let s=0;s<3;s++){
      const top=[(s-1)*0.54,1.2-(s===1?0:0.12),0.10],base=[(s-1)*0.18,-1.25,-0.12];
      addStem(top,[top[0]*0.4,0.0,0.0],root,0.018,1800);
      for(let j=0;j<7;j++){
        const t=j/7, c=[top[0]*(1-t)+base[0]*t,top[1]*(1-t)+base[1]*t-0.18*Math.sin(t*Math.PI),top[2]*(1-t)+base[2]*t];
        addCatalogMiniFloret(c,[0,-1,0.25],0.17*(1-t*0.22),pal,cfg.petals>=5?5:4,105);
      }
    }
  } else {
    const count=Math.min(cfg.heads,layouts.length);
    for(let i=0;i<count;i++){
      const f=layouts[i],ax=norm(f.a),ctrl=[f.c[0]-ax[0]*0.62,f.c[1]-ax[1]*0.62-0.34,f.c[2]-ax[2]*0.62-0.1];
      addStem(f.c,ctrl,root,0.024,2600,[0.12,0.25,0.08],[0.3,0.5,0.17]);
      if(cfg.form==='cluster')addCatalogHead(f.c,f.a,f.L*0.78,cfg,pal);
      else if(cfg.form==='tropical')addCatalogHead(f.c,f.a,f.L,cfg,pal);
      else addCatalogHead(f.c,f.a,f.L,cfg,pal);
    }
  }
  addLeaf([-0.28,-1.35,-0.18],[-0.56,0.7,0.44],2.9,0.92,0.22,[0.10,0.25,0.08],[0.30,0.5,0.18],1050);
  addLeaf([0.22,-1.34,-0.16],[0.58,0.68,0.44],0.1,0.92,0.22,[0.10,0.25,0.08],[0.30,0.5,0.18],1050);
  addLeaf([0.02,-1.8,-0.16],[0.02,0.82,0.55],1.5,0.80,0.20,[0.10,0.25,0.08],[0.30,0.5,0.18],950);
  if(cfg.form!=='spike'&&cfg.form!=='hanging')addCatalogDisc(frame([0,0,0],[0,0,1]),[0,0,0],0.001,pal,0);
  addConnections(2600,[pal.edge[0],pal.edge[1],pal.edge[2]]);
}


// ============================================================================
// 10. WEBGL SHADERS (WITH BLOOM UNFURL TRANSITION) & RENDER LOOP
// ============================================================================
const VS = `
attribute vec3 aPos, aCol, aVec;
attribute vec2 aSF;
uniform mat3 uR;
uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair, uCamW, uCamY, uBloom, uDir;
varying vec4 vC;

vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.9 + t * 0.55) + 0.6 * sin(p.z * 3.1 + p.x * 1.3 + t * 0.37),
    sin(p.x * 2.2 + t * 0.47 + 1.7) + 0.6 * sin(p.z * 2.7 - t * 0.41 + p.y * 0.9),
    sin(p.x * 2.9 + p.y * 1.1 + t * 0.43) + 0.6 * sin(p.y * 2.5 - t * 0.52)
  );
}

void main() {
  float s = aSF.x;
  float tip = aSF.y;
  vec3 p = aPos;

  // Staggered botanical bloom unfurl: stems rise first, petals & filaments spiral open
  float radial = length(p.xz);
  float heightNorm = clamp((p.y + 2.65) / 4.2, 0.0, 1.0);
  float stagger = clamp(heightNorm * 0.34 + radial * 0.20 + s * 0.16, 0.0, 0.68);
  float b = clamp((uBloom - stagger) / max(0.001, 1.0 - stagger), 0.0, 1.0);
  // Smooth ease-out-back overshoot so petals unfurl organically
  float inv = 1.0 - b;
  float unfurl = 1.0 - inv * inv * inv * (1.0 - 0.38 * sin(b * 3.14159265));

  vec3 budAnchor = vec3(0.0, -2.55, -0.20);
  vec3 rel = p - budAnchor;
  float twist = (1.0 - unfurl) * 1.35 * uDir;
  float ct = cos(twist), st = sin(twist);
  rel.xz = mat2(ct, -st, st, ct) * rel.xz;
  rel.xz *= mix(0.06, 1.0, unfurl);
  rel.y *= mix(0.14, 1.0, smoothstep(0.0, 0.85, unfurl));
  p = budAnchor + rel;

  p += 0.042 * flow(p, uT);
  p += 0.011 * flow(p * 3.7 + 4.0, uT * 1.9);
  p += 0.0035 * vec3(
    sin(uT * 2.3 + s * 90.0),
    cos(uT * 2.9 + s * 70.0),
    sin(uT * 1.7 + s * 50.0)
  );

  vec3 hv = aVec * uHair * (0.7 + 0.5 * sin(uT * 1.4 + s * 40.0));
  hv += length(aVec) * 0.4 * vec3(
    sin(uT * 2.1 + s * 61.0),
    cos(uT * 1.7 + s * 47.0),
    sin(uT * 1.3 + s * 29.0)
  );
  p += tip * hv * unfurl;

  vec3 q = uR * p;
  float w = uCamW - q.z;
  gl_Position = vec4(q.x * uF / uAsp, (q.y + uCamY) * uF, (-q.z * 0.15 - uBias) * w, w);
  gl_PointSize = uPs * (0.35 + 0.65 * unfurl) * uCamW / w;
  float fade = smoothstep(0.0, 0.35, b);
  vC = vec4(aCol * (0.45 + 0.55 * fade), uAlpha * fade * (1.0 - 0.45 * tip));
}
`;

const FS = `
precision mediump float;
varying vec4 vC;
void main() {
  gl_FragColor = vC;
}
`;

function compileShader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s));
  }
  return s;
}

const prog = gl.createProgram();
gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VS));
gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(prog);
gl.useProgram(prog);

const loc = {};
for (const n of ['aPos', 'aCol', 'aVec', 'aSF']) loc[n] = gl.getAttribLocation(prog, n);
const U = {};
for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair', 'uCamW', 'uCamY', 'uBloom', 'uDir']) {
  U[n] = gl.getUniformLocation(prog, n);
}

const B = {
  pts:  { b: gl.createBuffer(), n: 0 },
  hair: { b: gl.createBuffer(), n: 0 },
  fil:  { b: gl.createBuffer(), n: 0 },
  conn: { b: gl.createBuffer(), n: 0 }
};

function uploadBuf(slot, arr) {
  gl.bindBuffer(gl.ARRAY_BUFFER, slot.b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
  slot.n = arr.length / 11;
}

function bindBuf(o) {
  gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
  const S = 44;
  gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
  gl.enableVertexAttribArray(loc.aCol); gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, S, 12);
  gl.enableVertexAttribArray(loc.aVec); gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, S, 24);
  gl.enableVertexAttribArray(loc.aSF);  gl.vertexAttribPointer(loc.aSF,  2, gl.FLOAT, false, S, 36);
}

  // Reuse the detailed, existing species renderers wherever they already exist.
  const EXISTING_FLOWER_BUILDERS = {
    rose: app.buildRoseScene,
    sunflower: app.buildSunflowerScene,
    lavender: app.buildLavenderScene,
    hydrangea: app.buildHydrangeaScene,
    lily: app.buildLilyScene
  };

  for (const key of Object.keys(FLOWER_META)) delete FLOWER_META[key];
  FLOWER_CATALOG.forEach((cfg, index) => {
    FLOWER_META[cfg.key] = {
      label: cfg.name + ' · ' + (index + 1) + '/100',
      camW: cfg.form === 'spike' || cfg.form === 'hanging' ? 7.5 : 7.3,
      camY: 0.25,
      spanY: cfg.form === 'spike' ? 3.0 : 2.8,
      spanX: 2.6,
      build: EXISTING_FLOWER_BUILDERS[cfg.key] || (() => buildCatalogFlowerScene(cfg, index))
    };
  });
  FLOWER_KEYS.splice(0, FLOWER_KEYS.length, ...FLOWER_CATALOG.map(f => f.key));

  // Minimal one-button navigation, using the existing animated close/open transition.
  const ui = document.getElementById('ui');
  ui.innerHTML = '<button class="pill" id="nextFlower" type="button" aria-label="Next flower" title="Next flower">✿</button><span id="counter" aria-live="polite" style="color:rgba(255,255,255,.74);font-size:11px;font-variant-numeric:tabular-nums;padding:0 6px;white-space:nowrap">1 / 100</span>';
  app.updateNextButton();
  app.applyFlowerGeometry(FLOWER_KEYS[0]);
})();
