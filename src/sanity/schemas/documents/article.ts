import { defineType, defineField } from 'sanity'
import { PreviewInput } from '@/sanity/components/PreviewInput'
import { creditTypeField } from '../objects/creditType'
import { HIDDEN_ALL_FIELDS_GROUP } from '@/sanity/lib/hideAllFields'

export const article = defineType({
  name: 'article',
  title: 'Artikkel',
  type: 'document',
  components: { input: PreviewInput },
  // Faner i toppen av dokumentet (samme mønster som om-siden): selve innholdet
  // i «Artikkel», finnbarhet i «Deling & søk» — lett tilgjengelig for redaktør.
  groups: [
    { name: 'innhold', title: 'Innhold', default: true },
    { name: 'seo', title: 'Deling & søk' },
    HIDDEN_ALL_FIELDS_GROUP,
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Tittel',
      type: 'string',
      group: 'innhold',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subtitle',
      title: 'Undertittel',
      type: 'string',
      group: 'innhold',
      // Feltene under er «standard-felter», men vi skjuler dem ALDRI når de
      // faktisk har innhold. Ellers ser en redaktør som bytter artikkeltype at
      // teksten forsvinner fra Studio, selv om den ligger trygt i dokumentet.
      hidden: ({ parent, value }) => parent?.type !== 'standard' && !value,
      description: 'Vises i kursiv rett under tittelen (valgfri)',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'innhold',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'type',
      title: 'Artikkeltype',
      type: 'string',
      group: 'innhold',
      options: {
        list: [
          { title: 'Feature', value: 'scrollytelling' },
          { title: 'Standard', value: 'standard' },
        ],
        layout: 'radio',
      },
      initialValue: 'standard',
      description:
        'Feature: bygd av seksjoner, med mer animasjon. Standard: pen lesevisning av brødteksten. Begge styrer farge likt (signaturfarge + fargemodus under). Typen bestemmer IKKE plassering på forsiden — det gjør feltet under.',
      validation: (rule) =>
        rule.required().custom((type, context) => {
          const doc = context.document as { sections?: unknown[]; body?: unknown[] } | undefined
          const hasSections = (doc?.sections?.length ?? 0) > 0
          const hasBody = (doc?.body?.length ?? 0) > 0
          if (type === 'standard' && hasSections && !hasBody) {
            return {
              message:
                'Denne saken har bare feature-seksjoner og ingen brødtekst. Den vises derfor fortsatt som feature-sak på nettsiden.',
              level: 'warning',
            }
          }
          return true
        }),
    }),
    defineField({
      name: 'frontpagePlacement',
      title: 'Plassering på forsiden',
      type: 'string',
      group: 'innhold',
      options: {
        list: [
          { title: 'Toppraden (store stående kort øverst)', value: 'top' },
          { title: 'Vanlig rad', value: 'regular' },
        ],
        layout: 'radio',
      },
      initialValue: 'regular',
      description:
        'Toppraden viser de tre nyeste sakene som er satt hit. Velges flere, flyttes de eldste ned i vanlige rader — ingen saker forsvinner fra forsiden.',
    }),
    defineField({
      name: 'menuFeatured',
      title: 'Fremhevet i menyen',
      type: 'boolean',
      group: 'innhold',
      initialValue: false,
      description:
        'På: denne saken vises som det store kortet i menyen (overstyrer «nyeste»). Bruk på én sak om gangen.',
    }),
    defineField({
      name: 'accentColor',
      title: 'Signaturfarge',
      type: 'string',
      group: 'innhold',
      options: {
        list: [
          { title: 'Marineblå', value: 'navy' },
          { title: 'Teal', value: 'teal' },
          { title: 'Lilla', value: 'purple' },
          { title: 'Magenta', value: 'magenta' },
          { title: 'Blå', value: 'blue' },
          { title: 'Grønn', value: 'green' },
          { title: 'Gull', value: 'gold' },
        ],
        layout: 'dropdown',
      },
      initialValue: 'navy',
      description: 'Fargen som preger tittel, sitater og faktabokser — som i trykksaken',
    }),
    defineField({
      name: 'colorMode',
      title: 'Fargemodus',
      type: 'string',
      group: 'innhold',
      options: {
        list: [
          { title: 'Lys mint-bakgrunn + farget tittel', value: 'light' },
          { title: 'Lys blå bakgrunn (som forsiden)', value: 'canvas' },
          { title: 'Lys tonet bakgrunn (signaturfargen)', value: 'tinted' },
          { title: 'Full farget bakgrunn', value: 'filled' },
          { title: 'Mørk (marineblå flate, lys tekst)', value: 'dark' },
        ],
        layout: 'radio',
      },
      initialValue: 'light',
      description:
        'Styrer bakgrunn og metning — som i trykksaken. På feature-saker bestemmer dette flaten bak alt innholdet (helskjerm-coveret øverst ligger alltid over hovedbildet).',
    }),
    defineField({
      name: 'heroLayout',
      title: 'Topp-oppsett',
      type: 'string',
      group: 'innhold',
      options: {
        list: [
          { title: 'Bilde øverst (fullbredde)', value: 'image-first' },
          { title: 'Tittel først, bilde under', value: 'heading-first' },
          { title: 'Tittel og bilde ved siden', value: 'side' },
          { title: 'Ingen bilde (kun farge + tittel)', value: 'none' },
          { title: 'Rundt portrett av kilde (navn buet rundt)', value: 'portrait' },
        ],
        layout: 'radio',
      },
      initialValue: 'image-first',
      hidden: ({ parent }) => parent?.type !== 'standard',
      description: 'Mangler bildet, vises tittel-toppen uansett',
    }),
    defineField({
      name: 'experts',
      title: 'Portretter av kilder / intervjuobjekter',
      type: 'array',
      group: 'innhold',
      of: [{ type: 'expertSource' }],
      validation: (Rule) => Rule.max(3),
      description:
        'Valgfritt — la stå tomt hvis saken ikke har en kilde å portrettere. Legg kilde-/intervjufoto HER (ikke som hovedbilde), maks 3. Hver vises som et rundt portrett med navn buet over og rolle buet under – i samme størrelse uansett om saken også har et hovedbilde/illustrasjon. Med flere portretter skaleres de ned til én rad. Ved topp-oppsett «Rundt portrett av kilde» er de toppen av saken. Har saken ikke noe hovedbilde, brukes det første portrettet også som forsidebilde.',
      hidden: ({ parent, value }) =>
        parent?.type !== 'standard' && !(Array.isArray(value) && value.length > 0),
    }),
    defineField({
      name: 'edition',
      title: 'Utgave',
      type: 'reference',
      group: 'innhold',
      to: [{ type: 'edition' }],
    }),
    defineField({
      name: 'author',
      title: 'Forfatter',
      type: 'reference',
      group: 'innhold',
      to: [{ type: 'author' }],
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publisert',
      type: 'datetime',
      group: 'innhold',
      // Nye saker får dagens dato, så de havner riktig på forsiden. Står den
      // tom, regnes saken som publisert da den ble opprettet.
      initialValue: () => new Date().toISOString(),
      description: 'Bestemmer rekkefølgen på forsiden — nyeste først. Fylles ut automatisk for nye saker.',
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      group: 'innhold',
      of: [{ type: 'reference', to: [{ type: 'tag' }] }],
    }),
    defineField({
      name: 'heroImage',
      title: 'Hovedbilde',
      type: 'image',
      group: 'innhold',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          title: 'Alt-tekst',
          type: 'string',
        },
        {
          name: 'caption',
          title: 'Bildetekst',
          type: 'text',
          rows: 2,
          description: 'Vises under hovedbildet inne i saken, ikke på kort.',
        },
        {
          name: 'credit',
          title: 'Fotograf / illustratør',
          type: 'string',
        },
        creditTypeField,
      ],
    }),
    defineField({
      name: 'cardImage',
      title: 'Bilde på kort (valgfritt)',
      type: 'image',
      group: 'innhold',
      options: { hotspot: true },
      description:
        'Brukes på forsiden, temasider, «Les også» og i menyen i stedet for hovedbildet. La stå tomt for å bruke hovedbildet også der.',
      fields: [
        {
          name: 'alt',
          title: 'Alt-tekst',
          type: 'string',
        },
      ],
    }),
    defineField({
      name: 'cardColor',
      title: 'Kortfarge (valgfri)',
      type: 'string',
      group: 'innhold',
      options: {
        list: [
          { title: 'Lilla', value: 'purple' },
          { title: 'Lyseblå', value: 'lightblue' },
          { title: 'Teal', value: 'teal' },
          { title: 'Gul', value: 'yellow' },
          { title: 'Grønn', value: 'green' },
          { title: 'Rosa', value: 'pink' },
          { title: 'Mint', value: 'mint' },
          { title: 'Mørk marineblå', value: 'navy' },
          { title: 'Mørk teal', value: 'deepteal' },
        ],
        layout: 'dropdown',
      },
      description:
        'Fargen på sakens kort på forsiden, temasider og «Les også». La stå tom: da trekkes fargen automatisk. Velg selv når bildet krever det — f.eks. mørk marineblå til en illustrasjon med mørkeblå bakgrunn.',
    }),
    defineField({
      name: 'heroVideo',
      title: 'Hero-video',
      type: 'file',
      group: 'innhold',
      options: { accept: 'video/*' },
      description: 'Loopende video som vises i stedet for hovedbilde på forsidekort',
    }),
    defineField({
      name: 'teaser',
      title: 'Teaser',
      type: 'text',
      group: 'innhold',
      rows: 2,
      description: 'Kort intro for forsiden (1-2 setninger)',
    }),
    defineField({
      name: 'estimatedReadTime',
      title: 'Lesetid (minutter)',
      type: 'number',
      group: 'innhold',
    }),
    defineField({
      name: 'audioFile',
      title: 'Lydfil',
      type: 'file',
      group: 'innhold',
      options: { accept: 'audio/*' },
      description: 'MP3-opplesning av artikkelen',
    }),
    defineField({
      name: 'sections',
      title: 'Seksjoner',
      type: 'array',
      group: 'innhold',
      of: [
        { type: 'heroSection' },
        { type: 'textWithImage' },
        { type: 'fullscreenParallax' },
        { type: 'pullQuote' },
        { type: 'videoSection' },
        { type: 'audioSection' },
        { type: 'factBox' },
        { type: 'gallery' },
        { type: 'collage' },
        { type: 'statementPanel' },
        { type: 'stickyPortrait' },
        { type: 'recipeCard' },
        { type: 'countUpFact' },
        { type: 'numberedStop' },
        { type: 'illustratedCover' },
        { type: 'illustratedScene' },
        { type: 'ansiennitetSlider' },
        { type: 'koeSlider' },
        { type: 'stickyVei' },
        { type: 'veideling' },
        { type: 'storbyKart' },
        { type: 'ansiennitetSjekk' },
        { type: 'gifKort' },
        { type: 'interactiveQuiz' },
      ],
      hidden: ({ parent, value }) =>
        parent?.type !== 'scrollytelling' && !(Array.isArray(value) && value.length > 0),
      description:
        'Byggeklosser for feature-artikler. Er lista tom, vises feature-saken som vanlig lesevisning (hovedbilde + brødtekst). Har en standard-sak bare seksjoner og ingen brødtekst, vises seksjonene — ingenting går tapt om du bytter artikkeltype.',
    }),
    defineField({
      name: 'body',
      title: 'Brødtekst',
      type: 'blockContent',
      group: 'innhold',
      hidden: ({ parent, value }) =>
        parent?.type !== 'standard' && !(Array.isArray(value) && value.length > 0),
      description:
        'Brødtekst for standard-artikler. På feature-saker brukes brødteksten så lenge du ikke har lagt inn seksjoner; legger du inn seksjoner, er det de som vises. Står brødteksten tom på en standard-sak med seksjoner, vises seksjonene.',
    }),
    defineField({
      name: 'seo',
      title: 'Deling & søk',
      type: 'seo',
      group: 'seo',
      // Introtekst + visning styres av SeoField/SeoInput (se SeoFields.tsx).
    }),
  ],
  preview: {
    select: {
      title: 'title',
      type: 'type',
      placement: 'frontpagePlacement',
      media: 'heroImage',
    },
    prepare({ title, type, placement, media }) {
      const kind = type === 'scrollytelling' ? '📜 Feature' : '📄 Standard'
      return {
        title,
        subtitle: placement === 'top' ? `${kind} · toppraden` : kind,
        media,
      }
    },
  },
  orderings: [
    {
      title: 'Publiseringsdato',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
})
