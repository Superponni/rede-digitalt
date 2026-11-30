import { defineArrayMember, defineField, defineType } from 'sanity'

/** «Ta med eller gi slipp?» i brødteksten: leseren velger, så vises hva kilden gjorde. */
export const inlineKeepOrLet = defineType({
  name: 'inlineKeepOrLet',
  title: 'Ta med eller gi slipp',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Tittel', type: 'string', initialValue: 'Ta med eller gi slipp?' }),
    defineField({ name: 'intro', title: 'Intro (valgfri)', type: 'text', rows: 2 }),
    defineField({ name: 'who', title: 'Hvem det handler om', type: 'string', description: 'F.eks. «Torunn og Erik». Brukes i resultatet.' }),
    defineField({
      name: 'items',
      title: 'Ting',
      type: 'array',
      validation: (rule) => rule.required().min(2).max(6),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'thing',
          fields: [
            { name: 'text', title: 'Hva', type: 'string' },
            { name: 'kept', title: 'De tok det med', type: 'boolean', initialValue: true },
            { name: 'explanation', title: 'Hva de gjorde', type: 'text', rows: 2 },
          ],
          preview: {
            select: { title: 'text', kept: 'kept' },
            prepare: ({ title, kept }) => ({ title, subtitle: kept ? 'Tok med' : 'Ga slipp' }),
          },
        }),
      ],
    }),
    defineField({ name: 'endText', title: 'Avslutning', type: 'text', rows: 2 }),
  ],
  preview: { select: { title: 'title' }, prepare: ({ title }) => ({ title, subtitle: 'Ta med eller gi slipp' }) },
})
