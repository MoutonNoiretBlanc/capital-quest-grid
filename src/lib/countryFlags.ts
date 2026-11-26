/** URL d'une image de drapeau (flagcdn) à partir du code ISO alpha-2. */
export function flagImgSrc(iso?: string, width: 20 | 40 | 80 = 20): string | undefined {
  if (!iso || iso.length !== 2) return undefined;
  return `https://flagcdn.com/w${width}/${iso.toLowerCase()}.png`;
}
