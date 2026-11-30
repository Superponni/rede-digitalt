import { defineArrayMember, defineField, defineType } from 'sanity'

/** «Sant eller skrøne?» i brødteksten på standardsaker: én påstand om gangen. */
export const inlineTrueFalse = defineType({
  name: 'inlineTrueFalse',
  title: 'Sant eller skrøne',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Tittel', type: 'string', initialValue: 'Sant eller skrøne?' }),
    defineField({ name: 'intro', title: 'Intro (valgfri)', type: 'text', rows: 2 }),
    defineField({
      name: 'statements',
      title: 'Påstander',
      type: 'array',
      validation: (rule) => rule.required().min(2),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'statement',
          fields: [
            { name: 'text', title: 'Påstand', type: 'text', rows: 2 },
            { name: 'isTrue', title: 'Påstanden er sann', type: 'boolean', initialValue: true },
            { name: 'explanation', title: 'Forklaring etter svar (valgfri)', type: 'text', rows: 2 },
          ],
          preview: {
            select: { title: 'text', isTrue: 'isTrue' },
            prepare: ({ title, isTrue }) => ({ title, subtitle: isTrue ? 'Sant' : 'Skrøne' }),
          },
        }),
      ],
    }),
    defineField({ name: 'endText', title: 'Avslutning', type: 'text', rows: 2, description: 'Vises sammen med resultatet.' }),
  ],
  preview: { select: { title: 'title' }, prepare: ({ title }) => ({ title, subtitle: 'Sant eller skrøne' }) },
})
