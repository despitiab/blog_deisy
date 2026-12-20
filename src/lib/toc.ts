export type Heading = { depth: number; slug: string; text: string };

export function tocHeadings(headings: Heading[]): Heading[] {
  const titulos = headings.filter((h) => h.depth <= 2);
  return titulos.length >= 2 ? titulos : [];
}
