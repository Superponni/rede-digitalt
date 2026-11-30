// «Foto:» eller «Illustrasjon:» foran navnet, som i det trykte magasinet.
// Feltet «Type bilde» i Studio styrer; står det tomt, er det et foto.
export type CreditType = 'photo' | 'illustration'

export function creditLine(credit: string | undefined, type?: CreditType | null): string | undefined {
  if (!credit) return undefined
  return `${type === 'illustration' ? 'Illustrasjon' : 'Foto'}: ${credit}`
}
