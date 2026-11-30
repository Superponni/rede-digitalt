'use client'

import { useEffect, useRef, useState } from 'react'
import { HUES, MAGENTA, tint } from '@/lib/palette'
import { Reveal } from './Reveal'

export interface InlineTrueFalseValue {
  title?: string
  intro?: string
  statements?: { _key: string; text?: string; isTrue?: boolean; explanation?: string }[]
  endText?: string
}

const SURFACE = tint(HUES.yellow, 30)
const PILL =
  'label inline-flex min-h-12 items-center justify-center rounded-full px-7 transition-[background-color,transform] duration-200 active:scale-[0.97] motion-reduce:active:scale-100'

/**
 * «Sant eller skrøne?» — én påstand om gangen. Leseren svarer, får fasiten med
 * én gang og går videre. Fokus flyttes til fasit og neste påstand, så det kan
 * brukes med tastatur og skjermleser.
 */
export function InlineTrueFalse({ value }: { value: InlineTrueFalseValue }) {
  const items = value.statements ?? []
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const focusRef = useRef<HTMLParagraphElement | null>(null)
  const moved = useRef(false)

  const finished = index >= items.length
  const item = items[index]
  const answered = !finished && answers.length > index
  const correct = answered && answers[index] === Boolean(item.isTrue)
  const score = items.filter((s, i) => answers[i] === Boolean(s.isTrue)).length

  useEffect(() => {
    if (moved.current) focusRef.current?.focus({ preventScroll: true })
  }, [index, answered])

  if (items.length === 0) return null

  const answer = (a: boolean) => {
    moved.current = true
    setAnswers((prev) => [...prev, a])
  }
  const restart = () => {
    setAnswers([])
    setIndex(0)
  }

  return (
    <Reveal as="section" y={24} duration={0.8} className="-mx-5 my-12 p-6 text-navy first:mt-0 tab:mx-0 tab:p-10" style={{ backgroundColor: SURFACE }}>
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-[28px] leading-[1.1] desk:text-[36px]" style={{ color: MAGENTA }}>
          {value.title || 'Sant eller skrøne?'}
        </h3>
        <span className="label shrink-0 tabular-nums" aria-label={`Påstand ${Math.min(index + 1, items.length)} av ${items.length}`}>
          {Math.min(index + 1, items.length)}/{items.length}
        </span>
      </div>
      {value.intro && index === 0 && !answered && <p className="mt-3 text-lg leading-normal">{value.intro}</p>}

      <div aria-hidden className="mt-5 flex gap-1.5">
        {items.map((s, i) => (
          <span
            key={s._key}
            className="h-1.5 flex-1 rounded-full transition-colors duration-300"
            style={{ backgroundColor: answers.length > i ? MAGENTA : 'rgba(0,56,101,0.18)' }}
          />
        ))}
      </div>

      {/* Fast minstehøyde, så teksten under ikke hopper mellom påstandene. */}
      <div className="mt-8 flex min-h-[300px] flex-col tab:min-h-[260px]">
        {finished ? (
          <>
            <p ref={focusRef} tabIndex={-1} className="font-display text-[32px] leading-[1.15] outline-none desk:text-[44px]">
              Du fikk {score} av {items.length}
            </p>
            {value.endText && <p className="mt-4 font-serif text-[21px] font-medium leading-snug text-magenta desk:text-2xl">{value.endText}</p>}
            <div className="mt-auto pt-6">
              <button type="button" onClick={restart} className={`${PILL} bg-white text-navy hover:bg-cream`}>
                Prøv igjen
              </button>
            </div>
          </>
        ) : (
          <>
            <p
              ref={answered ? undefined : focusRef}
              tabIndex={-1}
              className="font-quote text-[28px] leading-[1.2] outline-none desk:text-[36px]"
              style={{ textWrap: 'balance' }}
            >
              {item.text}
            </p>
            <div className="mt-auto pt-6">
              {answered ? (
                <div className="flex flex-col gap-4 tab:flex-row tab:items-center tab:justify-between">
                  <p ref={focusRef} tabIndex={-1} className="text-lg leading-snug outline-none desk:text-xl">
                    <strong className="font-bold" style={{ color: MAGENTA }}>
                      {item.isTrue ? 'Sant!' : 'Skrøne!'}
                    </strong>{' '}
                    {correct ? 'Du hadde rett.' : item.isTrue ? 'Det stemmer faktisk.' : 'Den gikk du på.'}
                    {item.explanation && <span className="mt-1 block">{item.explanation}</span>}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIndex((i) => i + 1)}
                    className={`${PILL} shrink-0 bg-navy text-white hover:bg-[#0A4473]`}
                  >
                    {index === items.length - 1 ? 'Se resultatet' : 'Neste'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => answer(true)} className={`${PILL} flex-1 bg-navy text-white hover:bg-[#0A4473] tab:flex-none`}>
                    Sant
                  </button>
                  <button type="button" onClick={() => answer(false)} className={`${PILL} flex-1 bg-white text-navy hover:bg-cream tab:flex-none`}>
                    Skrøne
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Reveal>
  )
}
