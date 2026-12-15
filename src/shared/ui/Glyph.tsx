const glyphs = {
  rad: '☢',
  bio: '☣',
  sun: '☀',
  drop: '☂',
  wind: '≋',
  eye: '◉',
  skull: '☠',
  pin: '⌖',
  radio: '◌',
  search: '⌕',
} as const;

export type GlyphName = keyof typeof glyphs;

export function Glyph({ name }: { name: GlyphName }) {
  return (
    <span className="glyph" aria-hidden="true">
      {glyphs[name]}
    </span>
  );
}
