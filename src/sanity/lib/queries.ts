import { defineQuery } from 'next-sanity'

// Delt filter: kun publiserbare artikler. Utkast uten slug ekskluderes så
// lenke-bygging ikke krasjer. Brukes på tvers av alle artikkel-spørringer slik
// at intensjonen (kun-publiserbare) bor ett sted.
const PUBLISHABLE_ARTICLE = `_type == "article" && defined(slug.current)`

// Publiseringsdato med reserve: saker uten dato (glemt i Studio) regnes som
// publisert da de ble opprettet — ellers havner de bakerst overalt.
const PUBLISHED = `coalesce(publishedAt, _createdAt)`

// Samme for videoer: må ha slug og enten Vimeo-lenke eller opplastet fil.
const PUBLISHABLE_VIDEO = `_type == "videoPost" && defined(slug.current) && (defined(vimeoUrl) || defined(video.asset))`

// Felles SEO-fragment. `legacyOgDescription` plukker opp den gamle topp-nivå-
// `ogDescription` fra dokumenter importert før seo-objektet, så fallback i
// generateMetadata fungerer uten re-import.
const SEO_FRAGMENT = `
  seo {
    metaTitle,
    metaDescription,
    shareImage,
    noIndex
  },
  "legacyOgDescription": ogDescription
`

// Felles kort-projeksjon (forside, tema, «Les også», artikkelliste). Når et kort
// trenger et nytt felt, legges det HER — ett sted i stedet for fem. Spørringer
// som trenger ekstra (heroVideoUrl, edition, expertPortrait) legger det til
// etter ${CARD_CORE}.
// Kort (forside, tema, «Les også», meny) bruker eget kortbilde når det er satt,
// ellers hovedbildet. Feltet heter fortsatt `heroImage` ut til komponentene.
const CARD_IMAGE = `"heroImage": coalesce(cardImage, heroImage)`

const CARD_CORE = `
  _id, title, slug, type, teaser, cardColor, ${CARD_IMAGE},
  tags[]->{ _id, title, slug }
`

export const ARTICLES_QUERY = defineQuery(
  `*[${PUBLISHABLE_ARTICLE}] | order(${PUBLISHED} desc) {
    ${CARD_CORE},
    "heroVideoUrl": heroVideo.asset->url,
    edition->{ _id, title, number, year }
  }`
)

export const ARTICLE_BY_SLUG_QUERY = defineQuery(
  `*[_type == "article" && slug.current == $slug][0] {
    _id,
    title,
    subtitle,
    slug,
    type,
    teaser,
    accentColor,
    colorMode,
    heroLayout,
    experts[]{ name, role, portrait },
    heroImage,
    body,
    sections,
    publishedAt,
    _updatedAt,
    estimatedReadTime,
    "audioFileUrl": audioFile.asset->url,
    tags[]->{ _id, title, slug },
    edition->{ _id, title, number, year },
    author->{ _id, name, slug, bio, portrait },
    ${SEO_FRAGMENT}
  }`
)

// «Les også» tema-først: ekte tema-søsken (deler minst én tag) hentes adskilt
// fra et nyeste-fallback, slik at vi alltid kan fylle opp til 3 selv om temaet
// er tynt. Gjelder ALLE artikkeltyper (ikke lenger bare scrollytelling).
// Fletting + klipp skjer i mergeRelated (src/lib/related.ts).
export const RELATED_ARTICLES_QUERY = defineQuery(
  `{
    "sameTheme": *[${PUBLISHABLE_ARTICLE} && _id != $id && references($tagIds)] | order(${PUBLISHED} desc) [0...6] {
      ${CARD_CORE}
    },
    "recent": *[${PUBLISHABLE_ARTICLE} && _id != $id] | order(${PUBLISHED} desc) [0...6] {
      ${CARD_CORE}
    }
  }`
)

export const MENU_QUERY = defineQuery(
  `{
    "tags": *[_type == "tag" && defined(slug.current)] | order(title asc) { _id, title, slug },
    "featured": *[${PUBLISHABLE_ARTICLE} && frontpagePlacement == "top"] | order(select(menuFeatured == true => 1, 0) desc, publishedAt desc) [0] {
      _id, title, slug, ${CARD_IMAGE}, "heroVideoUrl": heroVideo.asset->url, tags[]->{ _id, title }
    }
  }`
)

export const TAG_PAGE_QUERY = defineQuery(
  `{
    "tags": *[_type == "tag" && defined(slug.current)] | order(title asc) { _id, title, slug },
    "tag": *[_type == "tag" && slug.current == $slug][0] { _id, title, slug },
    "articles": *[${PUBLISHABLE_ARTICLE} && references(*[_type == "tag" && slug.current == $slug][0]._id)] | order(${PUBLISHED} desc) {
      ${CARD_CORE},
      "heroVideoUrl": heroVideo.asset->url
    }
  }`
)

// Forsiden (malen høsten 2026). Selve fordelingen på rader skjer i Forside.tsx;
// spørringen henter bare råstoffet:
//   - topIds: de tre toppsakene, håndplukket på forside-dokumentet (kan stå tomt)
//   - articles: alle saker, nyeste først, med utgave-id
//   - currentEdition: nyeste utgave som faktisk har saker, med trykkrekkefølgen
export const FRONTPAGE_QUERY = defineQuery(
  `{
    "topIds": *[_type == "frontPage"][0].topArticles[]._ref,
    "featureId": *[_type == "frontPage"][0].featureArticle._ref,
    "currentEdition": *[_type == "edition" && count(*[${PUBLISHABLE_ARTICLE} && edition._ref == ^._id]) > 0] | order(year desc, number desc) [0] {
      _id, title, number, year,
      "order": articleOrder[]._ref
    },
    "articles": *[${PUBLISHABLE_ARTICLE}] | order(${PUBLISHED} desc, _id asc) {
      ${CARD_CORE},
      "publishedAt": ${PUBLISHED},
      frontpagePlacement,
      "editionId": edition._ref,
      "credit": heroImage.credit,
      "creditType": heroImage.creditType,
      "authorName": author->name,
      "expertPortrait": experts[0].portrait,
      "heroVideoUrl": heroVideo.asset->url
    },
    "editorial": *[_type == "editorial"] | order(publishedAt desc) [0] {
      _id, title, slug, teaserText
    },
    "video": *[${PUBLISHABLE_VIDEO}] | order(publishedAt desc, _createdAt desc) [0] {
      _id, title, slug, description, thumbnail, duration
    },
    "podcast": *[_type == "podcastEpisode"] | order(episodeNumber desc, publishedAt desc) [0] {
      _id, title, spotifyUrl, thumbnail, duration, episodeNumber, publishedAt
    },
    "tags": *[_type == "tag" && defined(slug.current)] | order(title asc) { _id, title, slug }
  }`
)

// Videosiden (/video/<slug>). Vimeo-lenken vinner; ellers strømmes filen rett
// fra Sanitys filserver.
export const VIDEO_BY_SLUG_QUERY = defineQuery(
  `*[${PUBLISHABLE_VIDEO} && slug.current == $slug][0] {
    _id, title, slug, description, thumbnail, duration, publishedAt, _createdAt, _updatedAt,
    vimeoUrl,
    "videoUrl": video.asset->url,
    "mimeType": video.asset->mimeType,
    tags[]->{ _id, title, slug }
  }`
)

export const MEMBER_OFFERS_QUERY = defineQuery(
  `*[_type == "memberOffer"] | order(category asc, businessName asc) {
    _id,
    businessName,
    category,
    regions,
    discountSummary,
    shortDescription,
    discountDetails,
    howToRedeem,
    website,
    phone,
    locations,
    featured,
    "logo": logo{ asset, alt },
    "relatedArticleSlug": relatedArticle->slug.current
  }`
)

export const ABOUT_PAGE_QUERY = defineQuery(
  `{
    "page": *[_type == "aboutPage"][0] {
      label, title, intro,
      featureLabel, featureHeading, featureBody,
      paperOfferText, paperOfferLinkLabel, paperOfferUrl,
      topicsLabel, publisherLine, editionsHeading
    },
    "editions": *[_type == "edition"] | order(year desc, number desc) {
      _id, title, number, year, coverImage, publishedAt
    },
    "tags": *[_type == "tag" && defined(slug.current)] | order(title asc) {
      _id, title, slug
    }
  }`
)

export const PRIVACY_PAGE_QUERY = defineQuery(
  `*[_type == "privacyPage"][0] {
    title, intro, body, _updatedAt
  }`
)

export const EDITORIAL_PAGE_QUERY = defineQuery(
  `*[_type == "editorial"] | order(publishedAt desc) [0] {
    _id, title, subtitle, slug, teaserText, heroImage, fullText,
    accentColor, colorMode, heroLayout, experts[]{ name, role, portrait },
    publishedAt, _updatedAt,
    "audioFileUrl": audioFile.asset->url,
    edition->{ _id, title, number, year },
    author->{ _id, name },
    ${SEO_FRAGMENT}
  }`
)

// Lettvekts-spørring for sitemap.xml: kun det vi trenger for å liste URL-er og
// «sist endret»-datoer. Ekskluderer sider som er skjult fra Google (seo.noIndex).
export const SITEMAP_QUERY = defineQuery(
  `{
    "articles": *[${PUBLISHABLE_ARTICLE} && seo.noIndex != true] | order(${PUBLISHED} desc) {
      "slug": slug.current,
      _updatedAt,
      publishedAt
    },
    "tags": *[_type == "tag" && defined(slug.current)] | order(title asc) {
      "slug": slug.current,
      _updatedAt
    },
    "editorial": *[_type == "editorial" && seo.noIndex != true] | order(publishedAt desc) [0] {
      _updatedAt
    },
    "videos": *[${PUBLISHABLE_VIDEO}] { "slug": slug.current, _updatedAt },
    "memberOffersUpdated": *[_type == "memberOffer"] | order(_updatedAt desc) [0]._updatedAt
  }`
)
