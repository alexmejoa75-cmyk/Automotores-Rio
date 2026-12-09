/** Estrellas de solo lectura con soporte de medias (y fracciones) estrellas. */
export default function Stars({ value, size = 16, label }: { value: number; size?: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100))
  const row = (fill: string) => (
    <span style={{ display: 'inline-flex', gap: 2 }}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill={fill} d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
      ))}
    </span>
  )
  return (
    <span role="img" aria-label={label ?? `${value.toLocaleString('es-AR')} de 5 estrellas`} style={{ position: 'relative', display: 'inline-block', lineHeight: 0 }}>
      {row('var(--star-off)')}
      <span style={{ position: 'absolute', inset: 0, width: `${pct}%`, overflow: 'hidden' }}>{row('var(--star)')}</span>
    </span>
  )
}
