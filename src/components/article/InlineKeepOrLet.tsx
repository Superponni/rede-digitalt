'use client'

import { useState } from 'react'
import { HUES, tint } from '@/lib/palette'
import { Reveal } from './Reveal'

export interface InlineKeepOrLetValue {
  title?: string
  intro?: string
  who?: string
  items?: { _key: string; text?: string; kept?: boolean; explanation?: string }[]
  endText?: string
}

const SURFACE = tint(HUES.lightblue, 30)
const PILL =
  'label inline-flex min-h-12 flex-1 items-center justify-center rounded-full px-4 transition-[background-color,transform] duration-200 active:scale-[0.97] motion-reduce:active:scale-100'

/**
 * «Ta med eller gi slipp?» — alle tingene ligger framme samtidig. Når leseren
 * velger, blir kortet fylt (tar med) eller stiplet (gir slipp), og man får se
 * hva de i saken gjorde. Ingen riktige svar.
 */
export function InlineKeepOrLet({ value }: { value: InlineKeepOrLetValue }) {
  const items = value.items ?? []
  const [choice, setChoice] = useState<Record<string, boolean>>({})
  if (items.length === 0) return null

  const answered = items.filter((t) => t._key in choice)
  const same = answered.filter((t) => choice[t._key] === Boolean(t.kept)).length
  const done = answered.length === items.length
  const who = value.who || 'dem i saken'

  return (
    <Reveal as="section" y={24} duration={0.8} className="-mx-5 my-12 p-6 text-navy first:mt-0 tab:mx-0 tab:p-10" style={{ backgroundColor: SURFACE }}>
      <h3 className="font-display text-[28px] leading-[1.1] desk:text-[36px]">{value.title || 'Ta med eller gi slipp?'}</h3>
      {value.intro && <p className="mt-3 text-lg leading-normal">{value.intro}</p>}

      <ul className="mt-6 grid gap-4 tab:grid-cols-2">
        {items.map((item) => {
          const picked = item._key in choice
          const keep = choice[item._key]
          return (
            <li
              key={item._key}
              className={`flex min-h-[216px] flex-col tab:min-h-[250px] border-2 p-5 transition-colors duration-300 ${
                picked ? (keep ? 'border-navy bg-navy text-white' : 'border-dashed border-navy/60 bg-transparent') : 'border-white bg-white'
              }`}
            >
              <p className="font-display text-[22px] leading-[1.15] desk:text-[26px]" style={{ textWrap: 'balance' }}>
                {item.text}
              </p>
              <div className="mt-auto pt-5" aria-live="polite">
                {picked ? (
                  <>
                    <p className="label mb-2">{keep ? 'Du tar med' : 'Du gir slipp'}</p>
                    {item.explanation && <p className="text-[17px] leading-snug">{item.explanation}</p>}
                  </>
                ) : (
                  <div className="flex gap-2">
                    {[true, false].map((v) => (
                      <button
                        key={String(v)}
                        type="button"
                        aria-label={`${v ? 'Ta med' : 'Gi slipp'}: ${item.text}`}
                        onClick={() => setChoice((c) => ({ ...c, [item._key]: v }))}
                        className={`${PILL} ${v ? 'bg-navy text-white hover:bg-[#0A4473]' : 'bg-navy-10 text-navy hover:bg-navy-20'}`}
                      >
                        {v ? 'Ta med' : 'Gi slipp'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-8 flex min-h-[172px] flex-col gap-4 tab:min-h-[140px] tab:flex-row tab:items-center tab:justify-between" aria-live="polite">
        {done ? (
          <>
            <div>
              <p className="font-display text-2xl leading-[1.15] desk:text-[30px]">
                Du valgte som {who} i {same} av {items.length}
              </p>
              {value.endText && <p className="mt-2 font-serif text-lg font-medium leading-snug text-magenta desk:text-xl">{value.endText}</p>}
            </div>
            <button
              type="button"
              onClick={() => setChoice({})}
              className="label inline-flex min-h-12 shrink-0 items-center justify-center self-start rounded-full bg-white px-6 transition-colors hover:bg-cream tab:self-center"
            >
              Velg på nytt
            </button>
          </>
        ) : (
          <p className="label">
            {answered.length} av {items.length} valgt
          </p>
        )}
      </div>
    </Reveal>
  )
}
