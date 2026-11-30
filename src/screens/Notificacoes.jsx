import { AnimatePresence, motion } from 'framer-motion'
import { useData, useNav } from '../store.jsx'
import { Press, TopBar, Stagger, Item } from '../components/ui.jsx'
import sprite from '../assets/notif-avatar.png'
import dot from '../assets/unread-dot.svg'

export default function Notificacoes() {
  const { notifs, setNotifs } = useData()
  const { showToast } = useNav()
  const unread = notifs.filter((n) => n.unread).length
  const readAll = () => {
    if (!unread) return showToast('Você já leu todas as notificações 👍')
    setNotifs((all) => all.map((n) => ({ ...n, unread: false })))
    showToast(`${unread} notificaç${unread > 1 ? 'ões marcadas' : 'ão marcada'} como lida${unread > 1 ? 's' : ''}`)
  }
  const read = (id) => setNotifs((all) => all.map((n) => (n.id === id ? { ...n, unread: false } : n)))

  return (
    <>
      <TopBar title="Notificações" action={unread ? 'Ler todas' : null} onAction={readAll} />
      <div className="scroll">
        <Stagger className="section" style={{ paddingTop: 16, paddingBottom: 28, gap: 10 }}>
          {notifs.map((n) => (
            <Item key={n.id}>
              <Press
                as="div"
                scale={0.98}
                onClick={() => read(n.id)}
                animate={{ backgroundColor: n.unread ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.6)' }}
                transition={{ duration: 0.3 }}
                style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 16, boxShadow: 'var(--card-shadow)' }}
              >
                <div style={{ position: 'relative', width: 48, height: 38, borderRadius: 12, overflow: 'hidden', flexShrink: 0 }}>
                  <img
                    src={sprite}
                    alt=""
                    style={{ position: 'absolute', maxWidth: 'none', width: '412.9%', height: '330.65%', left: `${n.sprite[0]}%`, top: `${n.sprite[1]}%` }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <p className="t-semibold" style={{ fontSize: 14 }}>{n.title}</p>
                  <p style={{ fontSize: 13, color: 'var(--ink-60)' }}>{n.body}</p>
                  <p style={{ fontSize: 11, color: 'var(--ink-40)' }}>{n.time}</p>
                </div>
                <motion.div initial={false} animate={{ width: n.unread ? 8 : 0, marginLeft: n.unread ? 0 : -12 }} style={{ height: 8, flexShrink: 0 }}>
                  <AnimatePresence>
                    {n.unread && (
                      <motion.img
                        src={dot}
                        width="8"
                        height="8"
                        alt=""
                        style={{ display: 'block' }}
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.35, 1] }}
                        exit={{ scale: 0, transition: { duration: 0.2 } }}
                        transition={{ duration: 1.4, repeat: Infinity }}
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
              </Press>
            </Item>
          ))}
        </Stagger>
      </div>
    </>
  )
}
