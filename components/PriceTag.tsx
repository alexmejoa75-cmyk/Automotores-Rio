import { formatPrice } from '@/lib/format'
import type { Currency } from '@/lib/types'

export default function PriceTag({ price, currency, size = 'md' }: { price: number | null; currency: Currency | null; size?: 'md' | 'lg' }) {
  const p = formatPrice(price, currency)
  return (
    <div className={`price price--${size}`}>
      <span className="price__value">
        {p.symbol && <span className="price__cur">{p.symbol}</span>}
        {p.main}
      </span>
      {p.unknownCurrency && <span className="price__warn" title="El aviso original no indica si el precio es en pesos o en dólares">Moneda a confirmar</span>}
      {currency === 'USD' && <span className="price__hint">Dólares estadounidenses</span>}
      {currency === 'ARS' && <span className="price__hint">Pesos argentinos</span>}
    </div>
  )
}
