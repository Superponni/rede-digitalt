import { defineArrayMember, defineField, defineType } from 'sanity'

/**
 * Oppskrift i brødteksten på standardsaker: kort i full bredde der leseren kan
 * krysse av ingredienser og steg, doble mengden og starte en nedtelling.
 * (Feature-saker har sitt eget `recipeCard`.)
 */
export const inlineRecipe = defineType({
  name: 'inlineRecipe',
  title: 'Oppskrift',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Tittel', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3 }),
    defineField({
      name: 'image',
      title: 'Bilde',
      type: 'image',
      options: { hotspot: true },
      fields: [
        { name: 'alt', title: 'Alt-tekst', type: 'string' },
        { name: 'credit', title: 'Fotograf', type: 'string' },
      ],
    }),
    defineField({
      name: 'yieldAmount',
      title: 'Gir antall',
      type: 'number',
      description: 'Brukes til å velge enkel eller dobbel mengde, f.eks. 1. La stå tom for å skjule valget.',
    }),
    defineField({ name: 'yieldUnit', title: 'Enhet', type: 'string', description: 'F.eks. «brød» eller «porsjoner».' }),
    defineField({
      name: 'ingredients',
      title: 'Ingredienser',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'ingredient',
          fields: [
            { name: 'amount', title: 'Mengde (tall)', type: 'number', description: 'F.eks. 250, eller 0,5 for 1/2. Tom hvis det ikke er noe tall.' },
            { name: 'text', title: 'Resten', type: 'string', description: 'F.eks. «g hasselnøtter» eller «egg».' },
          ],
          preview: {
            select: { amount: 'amount', text: 'text' },
            prepare: ({ amount, text }) => ({ title: [amount, text].filter(Boolean).join(' ') }),
          },
        }),
      ],
    }),
    defineField({
      name: 'steps',
      title: 'Slik gjør du',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'step',
          fields: [
            { name: 'lead', title: 'Uthevet start (valgfri)', type: 'string', description: 'F.eks. «Visp eggene».' },
            { name: 'text', title: 'Tekst', type: 'text', rows: 3 },
            { name: 'minutes', title: 'Nedtelling i minutter (valgfri)', type: 'number', description: 'Gir en knapp leseren kan starte.' },
          ],
          preview: { select: { title: 'lead', subtitle: 'text' } },
        }),
      ],
    }),
    defineField({ name: 'outro', title: 'Avslutning', type: 'text', rows: 3 }),
  ],
  preview: {
    select: { title: 'title', media: 'image' },
    prepare: ({ title, media }) => ({ title: title || 'Oppskrift', subtitle: 'Oppskrift', media }),
  },
})
