'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { stegaClean } from 'next-sanity'
import { naturalSrc, focalPosition, type SanityImageRef } from '@/sanity/lib/imageHelpers'
import { HUES, tint } from '@/lib/palette'
import { Reveal } from './Reveal'

export interface InlineRecipeValue {
  title?: string
  intro?: string
  image?: SanityImageRef
  yieldAmount?: number
  yieldUnit?: string
  ingredients?: { _key: string; amount?: number; text?: string }[]
  steps?: { _key: string; lead?: string; text?: string; minutes?: number }[]
  outro?: string
}

const SURFACE = tint(HUES.purple, 20)
const EASE = 'ease-[cubic-bezier(0.22,0.61,0.36,1)]'
const PILL =
  'label inline-flex h-11 items-center justify-center rounded-full px-5 transition-colors duration-200'

/** 0,5 → «1/2», 1,5 → «1 1/2»; ellers vanlig tall med komma. */
function formatAmount(n: number): string {
  const whole = Math.floor(n)
  const rest = Math.round((n - whole) * 100) / 100
  const fraction = ({ 0.25: '1/4', 0.5: '1/2', 0.75: '3/4' } as Record<number, string>)[rest]
  if (fraction) return whole ? `${whole} ${fraction}` : fraction
  return String(Math.round(n * 100) / 100).replace('.', ',')
}

function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 ${
        on ? 'bg-violet text-white' : 'bg-white'
      }`}
      style={{ borderColor: HUES.violet, backgroundColor: on ? HUES.violet : '#FFFFFF' }}
    >
      {on && (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-3.5 w-3.5">
          <path d="M4 10.5 8.2 14.5 16 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  )
}

/** Kort lydsignal. Starter fra et klikk, så nettleseren tillater lyd. */
function beep(ctx: AudioContext | null) {
  if (!ctx) return
  for (const at of [0, 0.35, 0.7]) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.2, ctx.currentTime + at)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + 0.25)
    osc.connect(gain).connect(ctx.destination)
    osc.start(ctx.currentTime + at)
    osc.stop(ctx.currentTime + at + 0.25)
  }
}

/**
 * Nedtelling. Regner mot et klokkeslett, så den er riktig også etter at fanen
 * har ligget i bakgrunnen. Lyden kan ikke spilles av når skjermen er låst.
 */
function Timer({ minutes }: { minutes: number }) {
  const total = Math.round(minutes * 60)
  const [left, setLeft] = useState(total)
  const [endAt, setEndAt] = useState<number | null>(null)
  const audio = useRef<AudioContext | null>(null)
  const running = endAt !== null
  const done = left === 0

  useEffect(() => {
    if (endAt === null) return
    const tick = () => {
      const s = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) {
        setEndAt(null)
        beep(audio.current)
      }
    }
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [endAt])

  useEffect(() => () => void audio.current?.close(), [])

  const start = () => {
    if (!audio.current && typeof AudioContext !== 'undefined') audio.current = new AudioContext()
    setEndAt(Date.now() + left * 1000)
  }
  const reset = () => {
    setEndAt(null)
    setLeft(total)
  }
  const clock = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <span role="timer" className="min-w-[4.5ch] font-display text-[32px] leading-none tabular-nums" style={{ color: HUES.violet }}>
        {clock}
      </span>
      {!done && (
        <button
          type="button"
          onClick={running ? () => setEndAt(null) : start}
          className={`${PILL} text-white hover:opacity-90`}
          style={{ backgroundColor: HUES.violet }}
        >
          {running ? 'Pause' : left < total ? 'Fortsett' : `Start ${formatAmount(minutes)} min`}
        </button>
      )}
      {left < total && (
        <button type="button" onClick={reset} className={`${PILL} bg-white hover:bg-cream`} style={{ color: HUES.violet }}>
          Nullstill
        </button>
      )}
      <span className="sr-only" aria-live="assertive">
        {done ? 'Tiden er ute' : ''}
      </span>
      {done && (
        <span aria-hidden className="font-serif text-lg font-medium text-magenta">
          Tiden er ute!
        </span>
      )}
    </div>
  )
}

export function InlineRecipe({ value }: { value: InlineRecipeValue }) {
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [factor, setFactor] = useState(1)
  const toggle = (key: string) =>
    setChecked((prev) => {
      const next = new Set(prev)
      if (!next.delete(key)) next.add(key)
      return next
    })

  const unit = stegaClean(value.yieldUnit) ?? ''
  const hasImage = Boolean(value.image?.asset)
  const heading = 'label mb-4 tracking-[0.1em]'

  return (
    <Reveal as="section" y={24} duration={0.9} style={{ backgroundColor: SURFACE }} className="-mx-5 text-navy tab:mx-0">
      <div className={hasImage ? 'grid desk:grid-cols-12' : ''}>
        {hasImage && (
          <div className="relative aspect-[4/3] overflow-hidden desk:order-2 desk:col-span-5 desk:aspect-auto desk:min-h-[420px]">
            <Image
              src={naturalSrc(value.image!, 1600)}
              alt={value.image!.alt || ''}
              fill
              className="object-cover"
              style={{ objectPosition: focalPosition(value.image) }}
              sizes="(min-width: 1200px) 540px, 100vw"
            />
            {value.image!.credit && (
              <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs text-navy">
                Foto: {value.image!.credit}
              </span>
            )}
          </div>
        )}
        <div className="flex flex-col gap-5 p-6 tab:p-10 desk:order-1 desk:col-span-7 desk:justify-center">
          <span className="label inline-flex h-7 items-center self-start rounded-full bg-white px-3.5" style={{ color: HUES.violet }}>
            Oppskrift
          </span>
          <h2 className="font-display text-[36px] leading-[1.1] desk:text-[52px]" style={{ color: HUES.violet, textWrap: 'balance' }}>
            {value.title}
          </h2>
          {value.intro && <p className="font-serif text-[19px] font-medium leading-snug text-magenta desk:text-[22px]">{value.intro}</p>}
          {value.yieldAmount ? (
            <div role="group" aria-label="Velg mengde" className="flex flex-wrap gap-2">
              {[1, 2].map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={factor === f}
                  onClick={() => setFactor(f)}
                  className={`${PILL} ${EASE}`}
                  style={factor === f ? { backgroundColor: HUES.violet, color: '#FFFFFF' } : { backgroundColor: '#FFFFFF', color: HUES.violet }}
                >
                  {formatAmount(value.yieldAmount! * f)} {unit}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-x-12 gap-y-10 p-6 tab:p-10 desk:grid-cols-12">
        <div className="desk:col-span-5">
          <h3 className={heading} style={{ color: HUES.violet }}>
            Ingredienser
          </h3>
          <ul>
            {value.ingredients?.map((item) => {
              const on = checked.has(item._key)
              return (
                <li key={item._key} className="border-b" style={{ borderColor: 'rgba(62,42,87,0.2)' }}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(item._key)}
                    className="flex min-h-12 w-full items-center gap-4 py-2 text-left text-lg desk:text-xl"
                  >
                    <Check on={on} />
                    <span className={`transition-opacity duration-200 ${on ? 'line-through opacity-50' : ''}`}>
                      {item.amount != null && <strong className="font-bold">{formatAmount(item.amount * factor)} </strong>}
                      {item.text}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="desk:col-span-7">
          <h3 className={heading} style={{ color: HUES.violet }}>
            Slik gjør du
          </h3>
          <ol className="flex flex-col gap-8">
            {value.steps?.map((step, i) => {
              const on = checked.has(step._key)
              return (
                <li key={step._key}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(step._key)}
                    className="flex w-full items-start gap-5 text-left"
                  >
                    <span
                      aria-hidden
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-xl transition-colors duration-200"
                      style={on ? { backgroundColor: HUES.violet, color: '#FFFFFF' } : { backgroundColor: '#FFFFFF', color: HUES.violet }}
                    >
                      {on ? '✓' : i + 1}
                    </span>
                    <span className={`pt-1.5 text-lg leading-[1.6] transition-opacity duration-200 desk:text-xl ${on ? 'opacity-50' : ''}`}>
                      {step.lead && <strong className="font-bold">{step.lead} </strong>}
                      {step.text}
                    </span>
                  </button>
                  {step.minutes ? (
                    <div className="pl-16">
                      <Timer minutes={step.minutes} />
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ol>
        </div>

        {value.outro && (
          <p className="border-t pt-6 font-serif text-lg font-medium leading-snug desk:col-span-12 desk:text-xl" style={{ borderColor: 'rgba(62,42,87,0.2)' }}>
            {value.outro}
          </p>
        )}
      </div>
    </Reveal>
  )
}
