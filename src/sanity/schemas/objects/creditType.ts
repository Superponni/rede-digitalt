import { defineField } from 'sanity'

// Felles felt på hovedbilde og bilder i brødteksten (se src/lib/credit.ts).
export const creditTypeField = defineField({
  name: 'creditType',
  title: 'Type bilde',
  type: 'string',
  options: {
    list: [
      { title: 'Foto', value: 'photo' },
      { title: 'Illustrasjon', value: 'illustration' },
    ],
    layout: 'radio',
    direction: 'horizontal',
  },
  description: 'Styrer om det står «Foto:» eller «Illustrasjon:» foran navnet. Tomt = foto.',
})
