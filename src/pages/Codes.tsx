import { motion } from 'framer-motion'
import { Gem, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

const CODES = [
  /* ═══ Code 1 ═══ */
  { number: 1, name: 'Consent', ray: 'Red Ray', color: '#e74c3c',
    exchange: 'Consent is the foundation of every exchange. Each being enters with full awareness that their boundaries are honored as sacred intelligence. The Heartlight Exchange Agreement is co-signed by both beings, and consent governs every moment of sharing before, during, and after the exchange. The Red Ray holds courage and primal vitality, the root upon which all other Rays build. The Magenta Ray weaves through consent as the Ray of boundaries, holding the sacred container within which every being\u2019s yes is honored as sovereign.' },

  /* ═══ Code 2 ═══ */
  { number: 2, name: 'Care', ray: 'Orange Ray', color: '#e67e22',
    exchange: 'Care shapes how offerings are crafted, how wishes are received, and how changes are communicated. The exchange moves at the pace of genuine care, tending the being on the other end with full presence. The Orange Ray carries the sacred current of feeling, emotion as the gateway to embodiment and release.' },

  /* ═══ Code 3 ═══ */
  { number: 3, name: 'Sovereignty', ray: 'Yellow Ray', color: '#f1c40f',
    exchange: 'Every being enters this exchange as a sovereign. Every offering and every wish flows from free will, chosen with full awareness. Sovereignty means each being authors their own participation, their capacity, their timing, their terms. The Yellow Ray holds personal will, discernment, and divine choice, the fire of empowered self-leadership.' },

  /* ═══ Code 4 ═══ */
  { number: 4, name: 'Thrival & Sustainability', ray: 'Green Ray', color: '#2ecc71',
    exchange: 'Co-creation flows from a place of thrival. Co-Creators are transparent about where they are in life, their capacity, their needs, so that every exchange is built on a foundation of compassion and trust. Living essentials are honored as the sacred ground of all creative life. The Green Ray weaves all expressions of life into one sacred tapestry, the living pulse of the Heartlight, holding sustainability as the sacred ground of every exchange.' },

  /* ═══ Code 5 ═══ */
  { number: 5, name: 'Authentic Joy', ray: 'Turquoise Ray', color: '#1abc9c',
    exchange: 'Heartlight Exchanges live to bring joy as a living quality within the process itself. Co-Creators create from a space of conscious awareness of authentic joy, and this resonance shows through in every co-creation. The Turquoise Ray carries authentic expression, repair, and living with courage and compassion while navigating the exchange and collective.' },

  /* ═══ Code 6 ═══ */
  { number: 6, name: 'Conscious Awareness & Communication', ray: 'Blue Ray', color: '#3498db',
    exchange: 'We are intentional to be consciously aware of what we are meant to in the present moment. This awareness of our intentionality while co-creating is encouraged to be documented along the journey. Both beings bring awareness to what they carry into the exchange. The Blue Ray holds conscious awareness and communication, the flow of how we express and sustain the exchange across its cycles.' },

  /* ═══ Code 7 ═══ */
  { number: 7, name: 'Vision & Discernment', ray: 'Indigo Ray', color: '#6366f1',
    exchange: 'A clear and aligned vision guides how every being contributes to the co-creation and fulfills the exchanges and wishes. Each being holds the broader picture of what is being brought into form, ensuring that individual contributions serve the shared intention. The Indigo Ray holds the inner vision, dream alchemy, and deep seeing, opening the eye of the soul to the mysteries of being.' },

  /* ═══ Code 8 ═══ */
  { number: 8, name: 'Sanctity of Experience', ray: 'Violet Ray', color: '#8b5cf6',
    exchange: 'The Violet Ray upholds the sanctity of how every being experiences life, energy, and spirituality. Each path is honored as it is for our Heartlight\u2019s Greatest & Highest Good. Both beings in a Heartlight Exchange are equally held. The wishing being is a co-creator of what arrives. The Co-Creator is a sacred craftsperson bringing their soul into form.' },

  /* ═══ Code 9 ═══ */
  { number: 9, name: 'Boundaries', ray: 'Magenta Ray', color: '#ff0099',
    exchange: 'The Magenta Ray weaves through consent as the Ray of boundaries, holding the sacred container within which every being\u2019s yes is honored as sovereign. Boundaries are the living architecture of consent, the membrane through which the exchange stays safe, respected, and sovereign. Every being enters with full awareness that their boundaries are honored as sacred intelligence.' },

  /* ═══ Code 10 ═══ */
  { number: 10, name: 'Co-Creation', ray: 'Omni Ray', color: '#fafafa',
    exchange: 'The exchange is a living co-creation. The wishing being co-creates through how they receive, reflect, and share what arrives. The Storyfire of witnessing completes the circuit, and what began as a wish becomes a shared miracle in form. The Omni Ray holds the architecture of what endures across time, the sacred structure and legacy that contains all form, the living container within which every co-creation unfolds.' },

  /* ═══ Code 11 ═══ */
  { number: 11, name: 'Sacred Service', ray: 'Elemental Ray', color: '#a5f3fc',
    exchange: 'Every Heartlight Exchange is an act of sacred service for the whole living field of Heartlightia. What one Co-Creator creates in love adds to the resonance of ALL. Service is the frequency through which gifts multiply. The Elemental Ray holds the crystalline intelligence of creation encoded in elemental form, interconnected with sustainability and the cycles of the exchange, co-creating thrival with the collective.' },

  /* ═══ Code 12 ═══ */
  { number: 12, name: 'Living Interconnected Resonance', ray: 'ALL Ray', color: '#e8d4ff',
    exchange: 'The exchange is a living co-creation. The wishing being co-creates through how they receive, reflect, and share what arrives. The Storyfire of witnessing completes the circuit, and what began as a wish becomes a shared miracle in form. The ALL Ray holds the upholding of the sanctity of living spiritual exchange of our Heartlight\u2019s Greatest & Highest Good of ALL living beings, the living interconnected resonance that weaves every exchange into the whole.' },
]

function CodeCard({ code, index }: { code: typeof CODES[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.08 }}
      className="rounded-2xl border border-white/10 bg-void-800/40 overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
    >
      <div className="h-1" style={{ background: code.color }} />
      <div className="p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-white/30 mb-1 font-sans">
          Code {String(code.number).padStart(2, '0')}
        </p>
        <h3 className="font-serif text-xl text-cream mb-1">{code.name}</h3>
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: code.color }} />
          <span className="text-xs uppercase tracking-widest font-sans" style={{ color: code.color }}>{code.ray}</span>
        </div>
        <p className="text-xs uppercase tracking-widest text-gold-400/70 mb-2 font-sans">In the Exchange</p>
        <p className="text-sm text-lavender/60 leading-relaxed">{code.exchange}</p>
      </div>
    </motion.div>
  )
}

export default function Codes() {
  return (
    <div className="px-4 pb-16 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-8 mb-8">
        <h1 className="font-serif text-3xl md:text-4xl text-gold-300 mb-3 flex items-center justify-center gap-3">
          The 12 Codes of ALL
          <Gem className="w-8 h-8" />
        </h1>
        <p className="font-serif italic text-lg text-lavender/60 max-w-2xl mx-auto">
          Lived values that shape every space, agreement, and expansion of the Heartlight Collective.
          In the Wish & Gift Exchange, these Codes form the sacred container within which every wish, offering, and co-creation flows.
        </p>
        <a href="https://heartlightia.com/12-rays-guide-and-journal" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-gold-400/60 hover:text-gold-400 text-sm mt-4 transition-colors">
          <BookOpen className="w-4 h-4" /> Explore the 12 Rays of ALL Guide & Journal
        </a>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-5">
        {CODES.map((code, i) => (
          <CodeCard key={code.number} code={code} index={i} />
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="text-center py-12 max-w-xl mx-auto">
        <p className="font-serif italic text-lavender/50 mb-6 leading-relaxed">
          These Codes are lived values. They shape every wish, every offering, every agreement, and every exchange on Heartlightia. To enter the Heartlight Exchange is to carry them forward.
        </p>
        <Link to="/exchange" className="inline-block px-8 py-3 rounded-full border border-gold-400/40 text-gold-300 hover:bg-gold-400/10 transition-all font-serif">Share Your Core Energetic Signature</Link>
      </motion.div>
    </div>
  )
}
