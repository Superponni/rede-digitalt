import { defineArrayMember, defineField, defineType } from 'sanity'

const percent = (name: string, title: string) =>
  defineField({ name, title, type: 'number', validation: (rule) => rule.required().min(0).max(100) })

/** Illustrert kart i brødteksten: et kartbilde med punkter leseren kan trykke på. */
export const inlineMap = defineType({
  name: 'inlineMap',
  title: 'Kart med punkter',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Tittel', type: 'string' }),
    defineField({ name: 'intro', title: 'Intro (valgfri)', type: 'text', rows: 2 }),
    defineField({ name: 'image', title: 'Kartet', type: 'image', description: 'Illustrasjon (helst SVG) uten tall og navn. Punktene legges oppå.', validation: (rule) => rule.required() }),
    defineField({ name: 'alt', title: 'Beskrivelse av kartet', type: 'string' }),
    defineField({ name: 'credit', title: 'Kreditering', type: 'string', description: 'F.eks. «Kartdata: © OpenStreetMap-bidragsytere»' }),
    defineField({
      name: 'places',
      title: 'Steder',
      type: 'array',
      validation: (rule) => rule.required().min(2).max(8),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'place',
          fields: [
            defineField({ name: 'name', title: 'Sted', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'text', title: 'Tekst', type: 'text', rows: 3 }),
            percent('x', 'Fra venstre (prosent)'),
            percent('y', 'Fra toppen (prosent)'),
          ],
          preview: { select: { title: 'name', subtitle: 'text' } },
        }),
      ],
    }),
  ],
  preview: { select: { title: 'title', media: 'image' }, prepare: ({ title, media }) => ({ title, subtitle: 'Kart med punkter', media }) },
})
