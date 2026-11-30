export const sampleCase = {
  transcript:
    "My grandfather owned two acres of land in Kovilpatti. He died in 2015. My uncle started claiming the land in 2020. The patta is still in my grandfather's name.",
  expected: {
    previousOwner: 'grandfather',
    landExtent: { amount: 2, unit: 'acres' },
    propertyLocation: 'Kovilpatti',
    deathYear: '2015',
    claimantRelationship: 'uncle',
    claimYear: '2020',
    recordedOwner: 'grandfather',
    documents: ['patta'],
  },
} as const
