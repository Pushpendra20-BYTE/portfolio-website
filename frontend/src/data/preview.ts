/** The "your business as software" preview: one small working system, worded for each kind of business. All rows are made-up samples. */
type Words = { en: string; hi: string }
export type Row = { id: number; who: string; what: string; amount: number; paid: boolean }
export type Trade = {
  id: string
  label: string
  /** What one row is called */
  entry: Words
  who: Words
  what: Words
  document: Words
  /** Show the GST contained in the amount */
  gst?: boolean
  /** Dark, middle and light colours of the visitor's planet, then its atmosphere; `ink` is the preview's button colour */
  planet: [string, string, string, string]
  ink: string
  rows: Row[]
}

const rows = (...r: [string, string, number, boolean][]): Row[] => r.map(([who, what, amount, paid], id) => ({ id, who, what, amount, paid }))

export const trades: Trade[] = [
  {
    id: 'shop', label: 'Shop', gst: true, ink: '#2742d6', planet: ['#101f6e', '#3d5bff', '#cfe0ff', '#7fa2ff'],
    entry: { en: 'Sales', hi: 'बिक्री' }, who: { en: 'Customer', hi: 'ग्राहक' }, what: { en: 'Item', hi: 'सामान' }, document: { en: 'Invoice', hi: 'बिल' },
    rows: rows(['Ramesh', '2 ceiling fans', 3200, true], ['Anita', 'Mixer grinder', 2450, false], ['Imran', 'LED bulbs, 10', 900, true]),
  },
  {
    id: 'school', label: 'School or coaching', ink: '#8a4b00', planet: ['#5c2a05', '#e08a1e', '#ffe7b0', '#ffc56b'],
    entry: { en: 'Fees', hi: 'फीस' }, who: { en: 'Student', hi: 'छात्र' }, what: { en: 'Class', hi: 'कक्षा' }, document: { en: 'Fee receipt', hi: 'फीस रसीद' },
    rows: rows(['Aarav', 'Class 8, July', 1800, true], ['Sana', 'Class 10, July', 2200, false], ['Kabir', 'Class 6, July', 1500, false]),
  },
  {
    id: 'clinic', label: 'Clinic', ink: '#00695f', planet: ['#04413f', '#14a596', '#d5fff4', '#6ff5dc'],
    entry: { en: 'Visits', hi: 'मरीज़' }, who: { en: 'Patient', hi: 'मरीज़' }, what: { en: 'Visit', hi: 'जाँच' }, document: { en: 'Receipt', hi: 'रसीद' },
    rows: rows(['Meena', 'Consultation', 500, true], ['Harish', 'Dental cleaning', 1200, false], ['Farah', 'Follow-up', 300, true]),
  },
  {
    id: 'factory', label: 'Factory or wholesale', gst: true, ink: '#a8321a', planet: ['#4a1208', '#c8492a', '#ffc9a1', '#ff8f63'],
    entry: { en: 'Orders', hi: 'ऑर्डर' }, who: { en: 'Party', hi: 'पार्टी' }, what: { en: 'Material', hi: 'माल' }, document: { en: 'Invoice', hi: 'बिल' },
    rows: rows(['Patel Stores', '40 cartons', 48000, false], ['City Mart', '15 cartons', 18500, true], ['R K Agency', '25 cartons', 30500, false]),
  },
  {
    id: 'ngo', label: 'NGO', ink: '#2c6a1f', planet: ['#123c12', '#4d9e3a', '#e4f7a8', '#a5f08a'],
    entry: { en: 'Donations', hi: 'दान' }, who: { en: 'Donor', hi: 'दानदाता' }, what: { en: 'Programme', hi: 'कार्यक्रम' }, document: { en: 'Donation receipt', hi: 'दान रसीद' },
    rows: rows(['Suresh', 'School kits', 5000, true], ['Neha', 'Health camp', 2500, true], ['Vikram', 'Tree planting', 1100, false]),
  },
  {
    id: 'service', label: 'Service business', gst: true, ink: '#6a2fc0', planet: ['#2c0f5e', '#8a4bf0', '#ecd9ff', '#c29bff'],
    entry: { en: 'Jobs', hi: 'काम' }, who: { en: 'Client', hi: 'ग्राहक' }, what: { en: 'Work', hi: 'काम' }, document: { en: 'Invoice', hi: 'बिल' },
    rows: rows(['Joshi', 'AC repair', 1400, true], ['Hotel Rajwada', 'Yearly service', 12000, false], ['Pooja', 'Wiring', 2600, true]),
  },
]

export const ui = {
  en: { total: 'Total', received: 'Received', due: 'Due', amount: 'Amount', add: 'Add', paid: 'Paid', pending: 'Due', back: 'Back to list', to: 'To', remind: 'Reminder', gst: 'GST 18% included', yours: 'Your business', status: 'Status' },
  hi: { total: 'कुल', received: 'मिला', due: 'बाकी', amount: 'रकम', add: 'जोड़ें', paid: 'मिला', pending: 'बाकी', back: 'सूची पर वापस', to: 'नाम', remind: 'याद दिलाएँ', gst: '18% GST शामिल', yours: 'आपका व्यवसाय', status: 'स्थिति' },
}
