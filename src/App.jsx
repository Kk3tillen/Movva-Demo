import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider, useNav } from './store.jsx'
import NavBar from './components/NavBar.jsx'
import { Dialog } from './components/ui.jsx'
import Login from './screens/Login.jsx'
import Cadastro from './screens/Cadastro.jsx'
import Home from './screens/Home.jsx'
import Treino from './screens/Treino.jsx'
import Dieta from './screens/Dieta.jsx'
import Desafios from './screens/Desafios.jsx'
import Perfil from './screens/Perfil.jsx'
import CadastroTreino from './screens/CadastroTreino.jsx'
import RegistrarTreino from './screens/RegistrarTreino.jsx'
import Refeicao from './screens/Refeicao.jsx'
import Notificacoes from './screens/Notificacoes.jsx'
import Amigos from './screens/Amigos.jsx'

const TAB_SCREENS = { home: Home, treino: Treino, dieta: Dieta, desafios: Desafios, perfil: Perfil }
const STACK_SCREENS = {
  login: Login,
  cadastro: Cadastro,
  cadastroTreino: CadastroTreino,
  registrarTreino: RegistrarTreino,
  refeicao: Refeicao,
  notificacoes: Notificacoes,
  amigos: Amigos,
}

const ease = [0.32, 0.72, 0, 1] // iOS-like
const slide = {
  enter: (d) => ({ x: d > 0 ? '100%' : '-28%', zIndex: d > 0 ? 2 : 0, boxShadow: '0 0 0 rgba(0,0,0,0)' }),
  center: { x: 0, zIndex: 1, boxShadow: '-12px 0 30px rgba(0,0,0,0.12)', transition: { duration: 0.42, ease } },
  exit: (d) => ({ x: d > 0 ? '-28%' : '100%', zIndex: d > 0 ? 0 : 2, transition: { duration: 0.42, ease } }),
}

function TabsShell() {
  const { tab, tabDir } = useNav()
  const Screen = TAB_SCREENS[tab]
  return (
    <div className="tabs-shell">
      <div className="tabs-stage">
        <AnimatePresence initial={false} custom={tabDir}>
          <motion.div
            key={tab}
            className="screen"
            custom={tabDir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
      </div>
      <NavBar />
    </div>
  )
}

function Router() {
  const { top, dir, toast, hideToast } = useNav()
  const Screen = top.name === 'tabs' ? TabsShell : STACK_SCREENS[top.name]
  return (
    <div className="device">
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={top.key}
          className="screen"
          custom={dir}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
        >
          <Screen {...(top.params || {})} />
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            role="status"
            initial={{ y: -80, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            <span>{toast.msg}</span>
            {toast.action && (
              <button className="toast-action" onClick={() => { hideToast(); toast.action.onClick() }}>
                {toast.action.label}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <Dialog />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  )
}
