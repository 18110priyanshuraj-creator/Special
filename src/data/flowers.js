export const FLOWERS = Object.freeze({
  rose: {
    commonName: 'Garden Rose',
    scientificName: 'Rosa',
    family: 'Rosaceae',
    description: 'A layered bloom built from overlapping petal forms, fine surface points and delicate connecting filaments.'
  },
  spider: {
    commonName: 'Red Spider Lily',
    scientificName: 'Lycoris radiata',
    family: 'Amaryllidaceae',
    description: 'A radiating umbel with narrow recurved tepals and long filament-like stamens.'
  },
  sunflower: {
    commonName: 'Sunflower',
    scientificName: 'Helianthus annuus',
    family: 'Asteraceae',
    description: 'A composite flower head with a dense central disc and a ring of golden ray florets.'
  },
  lavender: {
    commonName: 'English Lavender',
    scientificName: 'Lavandula angustifolia',
    family: 'Lamiaceae',
    description: 'An aromatic flowering spike represented as compact whorls of violet florets.'
  },
  hydrangea: {
    commonName: 'Bigleaf Hydrangea',
    scientificName: 'Hydrangea macrophylla',
    family: 'Hydrangeaceae',
    description: 'A rounded corymb composed of many small four-sepal florets.'
  },
  bouquet: {
    commonName: 'Mixed Bouquet',
    scientificName: 'Mixed cultivated species',
    family: 'Multiple families',
    description: 'A composed arrangement bringing several botanical forms together in one scene.'
  },
  lily: {
    commonName: 'Stargazer Lily',
    scientificName: 'Lilium Oriental hybrid group',
    family: 'Liliaceae',
    description: 'An outward-facing oriental lily form with recurved tepals, contrasting markings and prominent stamens.'
  }
});

export const FLOWER_ORDER = Object.freeze([
  'rose', 'spider', 'sunflower', 'lavender', 'hydrangea', 'bouquet', 'lily'
]);
