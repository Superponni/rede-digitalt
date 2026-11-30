'use client'

import { useState } from 'react'
import type { SanityImageSource } from '@sanity/image-url'
import { HUES, MAGENTA, tint } from '@/lib/palette'
import { urlFor } from '@/sanity/lib/image'
import { Reveal } from './Reveal'

export interface InlineMapValue {
  title?: string
  intro?: string
  image?: SanityImageSource & { asset?: { _ref?: string } }
  /** Ferdig adresse i stedet for `image` (brukes ved lokal utprøving). */
  imageUrl?: string
  alt?: string
  credit?: string
  places?: { _key: string; name?: string; text?: string; x?: number; y?: number }[]
}

const SURFACE = tint(HUES.green, 20)

/**
 * Kart med nummererte punkter. Punktene på kartet og navnene under styrer det
 * samme valget. Alle tekstene ligger i samme rute, så feltet holder høyden.
 */
export function InlineMap({ value }: { value: InlineMapValue }) {
  const places = value.places ?? []
  const [active, setActive] = useState(0)
  const src = value.imageUrl ?? (value.image?.asset ? urlFor(value.image).url() : null)
  if (!src || places.length === 0) return null

  return (
    <Reveal as="section" y={24} duration={0.8} className="-mx-5 my-12 text-navy first:mt-0 tab:mx-0" style={{ backgroundColor: SURFACE }}>
      <div className="p-6 pb-5 tab:px-10 tab:pb-6 tab:pt-10">
        {value.title && <h3 className="font-display text-[28px] leading-[1.1] desk:text-[36px]">{value.title}</h3>}
        {value.intro && <p className="mt-3 text-lg leading-normal">{value.intro}</p>}
      </div>

      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG-kart, next/image gir ingen gevinst */}
        <img src={src} alt={value.alt ?? ''} loading="lazy" className="block h-auto w-full" />
        {places.map((place, i) => {
          const on = i === active
          return (
            <button
              key={place._key}
              type="button"
              aria-label={place.name}
              aria-pressed={on}
              onClick={() => setActive(i)}
              className={`absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center ${on ? 'z-10' : ''}`}
              style={{ left: `${place.x ?? 50}%`, top: `${place.y ?? 50}%` }}
            >
              <span
                className={`label flex size-8 items-center justify-center rounded-full text-white ring-2 ring-white transition-transform duration-200 motion-reduce:transition-none tab:size-10 ${on ? 'scale-125' : 'hover:scale-110'}`}
                style={{ backgroundColor: on ? MAGENTA : HUES.navy }}
              >
                {i + 1}
              </span>
            </button>
          )
        })}
      </div>
      {value.credit && <p className="px-6 pt-2 text-xs tab:px-10">{value.credit}</p>}

      <div className="p-6 pt-5 tab:px-10 tab:pb-10">
        <div className="flex flex-wrap gap-2">
          {places.map((place, i) => (
            <button
              key={place._key}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`label inline-flex min-h-11 items-center rounded-full px-4 transition-colors ${i === active ? 'text-white' : 'bg-white hover:bg-cream'}`}
              style={i === active ? { backgroundColor: MAGENTA } : undefined}
            >
              {i + 1}. {place.name}
            </button>
          ))}
        </div>
        <div className="mt-6 grid" aria-live="polite">
          {places.map((place, i) => (
            <div key={place._key} className={`[grid-area:1/1] transition-opacity duration-200 motion-reduce:transition-none ${i === active ? '' : 'invisible opacity-0'}`}>
              <p className="font-display text-2xl leading-[1.15] desk:text-[30px]">{place.name}</p>
              {place.text && <p className="mt-2 text-lg leading-normal">{place.text}</p>}
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  )
}
