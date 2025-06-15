import { useState } from 'react'
import CostSection from './components/CostSection'
import './App.css'

export default function App() {
  const [projectName, setProjectName] = useState('')
  const [projectType, setProjectType] = useState('')
  const [squareFootage, setSquareFootage] = useState('')
  const [timeline, setTimeline] = useState('')

  const [materials, setMaterials] = useState([{ description: '', quantity: '', price: '' }])
  const [labor, setLabor] = useState([{ description: '', quantity: '', price: '' }])
  const [equipment, setEquipment] = useState([{ description: '', quantity: '', price: '' }])

  const [permits, setPermits] = useState('')
  const [insurance, setInsurance] = useState('')
  const [utilities, setUtilities] = useState('')
  const [admin, setAdmin] = useState('')

  const [overhead, setOverhead] = useState(10)
  const [profit, setProfit] = useState(10)
  const [contingency, setContingency] = useState(15)

  const calcTotal = (items) =>
    items.reduce((sum, item) => {
      const q = parseFloat(item.quantity) || 0
      const p = parseFloat(item.price) || 0
      return sum + q * p
    }, 0)

  const materialsTotal = calcTotal(materials)
  const laborTotal = calcTotal(labor)
  const equipmentTotal = calcTotal(equipment)
  const indirectTotal = [permits, insurance, utilities, admin].reduce(
    (s, v) => s + (parseFloat(v) || 0),
    0
  )
  const subtotal = materialsTotal + laborTotal + equipmentTotal + indirectTotal
  const overheadAmount = subtotal * (parseFloat(overhead) || 0) / 100
  const profitAmount = (subtotal + overheadAmount) * (parseFloat(profit) || 0) / 100
  const contingencyAmount = (subtotal + overheadAmount + profitAmount) * (parseFloat(contingency) || 0) / 100
  const finalTotal = subtotal + overheadAmount + profitAmount + contingencyAmount

  const format = (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)

  return (
    <div className="container">
      <header>
        <h1>Remodeling Estimation Tool</h1>
        <p>Professional cost estimation for your remodeling projects</p>
      </header>
      <main>
        <section className="project-info">
          <h2>Project Information</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Project Name</label>
              <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Project Type</label>
              <select value={projectType} onChange={(e) => setProjectType(e.target.value)}>
                <option value="">Select project type</option>
                <option value="kitchen">Kitchen Remodel</option>
                <option value="bathroom">Bathroom Remodel</option>
                <option value="basement">Basement Finishing</option>
                <option value="whole-house">Whole House Renovation</option>
                <option value="addition">Home Addition</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Square Footage</label>
              <input type="number" value={squareFootage} onChange={(e) => setSquareFootage(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Timeline (weeks)</label>
              <input type="number" value={timeline} onChange={(e) => setTimeline(e.target.value)} />
            </div>
          </div>
        </section>

        <CostSection
          title="Materials"
          items={materials}
          setItems={setMaterials}
          placeholders={{ description: 'Material description', quantity: 'Quantity', price: 'Unit price' }}
        />
        <CostSection
          title="Labor"
          items={labor}
          setItems={setLabor}
          placeholders={{ description: 'Labor task', quantity: 'Hours', price: 'Rate per hour' }}
        />
        <CostSection
          title="Equipment & Tools"
          items={equipment}
          setItems={setEquipment}
          placeholders={{ description: 'Equipment description', quantity: 'Days', price: 'Daily rate' }}
        />

        <section className="indirect-costs">
          <h3>Indirect Costs</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Permits & Inspections</label>
              <input type="number" value={permits} onChange={(e) => setPermits(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Insurance</label>
              <input type="number" value={insurance} onChange={(e) => setInsurance(e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Utilities</label>
              <input type="number" value={utilities} onChange={(e) => setUtilities(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Administrative</label>
              <input type="number" value={admin} onChange={(e) => setAdmin(e.target.value)} />
            </div>
          </div>
        </section>

        <section className="markup-section">
          <h3>Overhead & Profit</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Overhead (%)</label>
              <input type="number" value={overhead} onChange={(e) => setOverhead(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Profit (%)</label>
              <input type="number" value={profit} onChange={(e) => setProfit(e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Contingency (%)</label>
              <input type="number" value={contingency} onChange={(e) => setContingency(e.target.value)} />
            </div>
          </div>
        </section>

        <section className="totals-section">
          <div className="total-line">
            <span>Subtotal (Direct + Indirect):</span>
            <span>{format(subtotal)}</span>
          </div>
          <div className="total-line">
            <span>Overhead:</span>
            <span>{format(overheadAmount)}</span>
          </div>
          <div className="total-line">
            <span>Profit:</span>
            <span>{format(profitAmount)}</span>
          </div>
          <div className="total-line">
            <span>Contingency:</span>
            <span>{format(contingencyAmount)}</span>
          </div>
          <div className="total-line final-total">
            <span>Total Project Cost:</span>
            <span>{format(finalTotal)}</span>
          </div>
        </section>
      </main>
    </div>
  )
}
