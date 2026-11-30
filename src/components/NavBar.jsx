import { motion } from 'framer-motion'
import { useNav } from '../store.jsx'
import { Press, spring } from './ui.jsx'

import inicioOn from '../assets/nav-inicio-on.svg'
import inicioOff from '../assets/nav-inicio-off.svg'
import treinoOn from '../assets/nav-treino-on.svg'
import treinoOff from '../assets/nav-treino-off.svg'
import dietaOn from '../assets/nav-dieta-on.svg'
import dietaOff from '../assets/nav-dieta-off.svg'
import desafiosOn from '../assets/nav-desafios-on.svg'
import desafiosOff from '../assets/nav-desafios-off.svg'
import perfilOn from '../assets/nav-perfil-on.svg'
import perfilOff from '../assets/nav-perfil-off.svg'

const ITEMS = [
  { id: 'home', label: 'Início', on: inicioOn, off: inicioOff },
  { id: 'treino', label: 'Treino', on: treinoOn, off: treinoOff },
  { id: 'dieta', label: 'Dieta', on: dietaOn, off: dietaOff },
  { id: 'desafios', label: 'Desafios', on: desafiosOn, off: desafiosOff },
  { id: 'perfil', label: 'Perfil', on: perfilOn, off: perfilOff },
]

export default function NavBar() {
  const { tab, setTab } = useNav()
  return (
    <nav className="navbar">
      {ITEMS.map((it) => {
        const on = tab === it.id
        return (
          <Press key={it.id} className={`nav-item${on ? ' on' : ''}`} scale={0.86} onClick={() => setTab(it.id)}>
            <motion.span className="icon" animate={{ y: on ? -2 : 0, scale: on ? 1.08 : 1 }} transition={spring}>
              <img src={it.off} width="22" height="22" alt="" style={{ opacity: on ? 0 : 1, transition: 'opacity .2s' }} />
              <img src={it.on} width="22" height="22" alt="" style={{ opacity: on ? 1 : 0, transition: 'opacity .2s' }} />
            </motion.span>
            <span>{it.label}</span>
          </Press>
        )
      })}
    </nav>
  )
}
