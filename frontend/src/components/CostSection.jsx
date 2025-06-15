import { Plus, Minus } from 'lucide-react'

export default function CostSection({ title, items, setItems, placeholders }) {
  const addItem = () => {
    setItems([...items, { description: '', quantity: '', price: '' }])
  }

  const removeItem = (index) => {
    if (items.length <= 1) return
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index, field, value) => {
    const updated = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    )
    setItems(updated)
  }

  const sectionTotal = items.reduce((sum, item) => {
    const q = parseFloat(item.quantity) || 0
    const p = parseFloat(item.price) || 0
    return sum + q * p
  }, 0)

  return (
    <div className="cost-section">
      <h3>{title}</h3>
      <div className="cost-items">
        {items.map((item, idx) => (
          <div className="cost-item" key={idx}>
            <input
              type="text"
              placeholder={placeholders.description}
              className="item-description"
              value={item.description}
              onChange={(e) => updateItem(idx, 'description', e.target.value)}
            />
            <input
              type="number"
              placeholder={placeholders.quantity}
              className="item-quantity"
              value={item.quantity}
              onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
            />
            <input
              type="number"
              placeholder={placeholders.price}
              className="item-price"
              step="0.01"
              value={item.price}
              onChange={(e) => updateItem(idx, 'price', e.target.value)}
            />
            <span className="item-total">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
              }).format((parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0))}
            </span>
            <button className="remove-item" onClick={() => removeItem(idx)}>
              <Minus size={16} />
            </button>
          </div>
        ))}
      </div>
      <button className="add-item" onClick={addItem}>
        <Plus size={16} style={{ marginRight: 4 }} /> Add {title.replace('&', '').split(' ')[0]}
      </button>
      <div className="section-total">
        <strong>{title} Total: {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(sectionTotal)}</strong>
      </div>
    </div>
  )
}
