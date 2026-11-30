import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useData, useNav } from '../store.jsx'
import { Press, TopBar, Stagger, Item, Empty } from '../components/ui.jsx'
import share from '../assets/share.svg'
import search from '../assets/search.svg'
import userPlus from '../assets/user-plus.svg'
import checkGreen from '../assets/check-green.svg'

const BTN = {
  add: { bg: '#e34200', color: '#fff', icon: userPlus, label: 'Adicionar' },
  added: { bg: 'rgba(48,140,77,0.12)', color: '#308c4d', icon: checkGreen, label: 'Adicionado' },
  pending: { bg: 'rgba(26,15,13,0.06)', color: 'rgba(26,15,13,0.5)', icon: null, label: 'Pendente' },
}

/** mode 'desafio': choose who joins a new challenge. Otherwise: manage friends. */
export default function Amigos({ mode }) {
  const { friends, setFriends } = useData()
  const { showToast, back } = useNav()
  const [q, setQ] = useState('')
  const desafio = mode === 'desafio'
  const added = friends.filter((f) => f.status === 'added')

  const toggle = (f) => {
    if (f.status === 'pending') return showToast(`Convite para ${f.name.split(' ')[0]} já foi enviado ⏳`)
    setFriends((all) => all.map((x) => (x.id === f.id ? { ...x, status: x.status === 'add' ? 'added' : 'add' } : x)))
  }
  const create = () => {
    if (!added.length) return showToast('Escolha pelo menos 1 amigo para o desafio')
    back()
    showToast(`Desafio criado com ${added.map((f) => f.name.split(' ')[0]).join(', ')} 🏆`)
  }
  const invite = async () => {
    const data = { title: 'Movva', text: 'Bora treinar comigo no Movva! 🦆', url: location.origin }
    try {
      if (navigator.share) await navigator.share(data)
      else { await navigator.clipboard?.writeText(data.url); showToast('Link de convite copiado 🔗') }
    } catch { /* cancelled */ }
  }
  const list = friends.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <>
      <TopBar title={desafio ? 'Novo desafio' : 'Adicionar amigos'} />
      <div className="scroll">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '20px 20px 4px' }}>
          <Press as="div" scale={0.98} onClick={invite} style={{ background: 'var(--orange)', borderRadius: 16, padding: 16, display: 'flex', gap: 14, alignItems: 'center', color: '#fff' }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <p className="t-semibold" style={{ fontSize: 14 }}>Convide quem ainda não usa o Movva</p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)' }}>Compartilhe seu link de convite</p>
            </div>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <img src={share} width="18" height="18" alt="" />
            </div>
          </Press>
          <label className="input-box" style={{ padding: '12px 14px' }}>
            <img src={search} width="18" height="18" alt="" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome ou @usuário" style={{ fontSize: 15 }} />
          </label>
        </div>

        <Stagger className="section" style={{ paddingTop: 4, paddingBottom: 28, gap: 10 }}>
          <Item as="p" className="t-bold" style={{ fontSize: 15 }}>{desafio ? 'Quem vai participar?' : 'Sugestões para você'}</Item>
          <AnimatePresence initial={false}>
            {list.map((f) => {
              const b = BTN[f.status]
              return (
                <motion.div key={f.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 14px', borderRadius: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 22, background: f.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
                      {f.initials}
                    </div>
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, whiteSpace: 'nowrap' }}>
                      <p className="t-semibold" style={{ fontSize: 14 }}>{f.name}</p>
                      <p style={{ fontSize: 12, color: 'var(--ink-55)' }}>{f.meta}</p>
                    </div>
                    <Press
                      scale={0.9}
                      onClick={() => toggle(f)}
                      animate={{ backgroundColor: b.bg, color: b.color }}
                      style={{ borderRadius: 8, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        {b.icon && (
                          <motion.img
                            key={b.icon}
                            src={b.icon}
                            width="14"
                            height="14"
                            alt=""
                            initial={{ scale: 0, rotate: -90 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0 }}
                          />
                        )}
                      </AnimatePresence>
                      {b.label}
                    </Press>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
          {!list.length && (
            <Empty title={`Ninguém encontrado para “${q.trim()}”`} body="Confira a grafia ou convide pelo link acima" />
          )}
        </Stagger>
      </div>
      {desafio && (
        <div className="footer">
          <Press className="btn-primary" onClick={create} aria-disabled={!added.length}>
            {added.length ? `Criar desafio com ${added.length} amigo${added.length > 1 ? 's' : ''}` : 'Criar desafio'}
          </Press>
        </div>
      )}
    </>
  )
}
