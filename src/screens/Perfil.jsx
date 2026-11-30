import { motion } from 'framer-motion'
import { useNav, useData } from '../store.jsx'
import { Press, Stagger, Item } from '../components/ui.jsx'
import CountUp from '../components/CountUp.jsx'
import avatar from '../assets/profile-avatar.png'
import editWhite from '../assets/edit-white.svg'
import statFlame from '../assets/stat-flame.svg'
import statDumbbell from '../assets/stat-dumbbell.svg'
import statTarget from '../assets/stat-target.svg'
import chevronRight from '../assets/chevron-right.svg'
import mEdit from '../assets/menu-edit.svg'
import mBell from '../assets/menu-bell.svg'
import mDumbbell from '../assets/menu-dumbbell.svg'
import mSalad from '../assets/menu-salad.svg'
import mInvite from '../assets/menu-invite.svg'
import mLock from '../assets/menu-lock.svg'
import mHelp from '../assets/menu-help.svg'
import mLogout from '../assets/menu-logout.svg'
import './perfil.css'

function MenuGroup({ items }) {
  return (
    <div className="menu-group">
      {items.map((it, i) => (
        <div key={it.label}>
          {i > 0 && <div className="menu-divider" />}
          <Press as="div" className="menu-item" scale={0.98} onClick={it.onClick}>
            <div className="menu-ico" style={it.danger ? { background: 'rgba(204,51,38,0.1)' } : undefined}>
              <img src={it.icon} width="16" height="16" alt="" />
            </div>
            <p className="t-medium" style={{ color: it.danger ? 'var(--danger)' : undefined }}>{it.label}</p>
            {it.badge && <span className="menu-badge">{it.badge}</span>}
            {!it.danger && <img src={chevronRight} width="16" height="16" alt="" />}
          </Press>
        </div>
      ))}
    </div>
  )
}

export default function Perfil() {
  const { push, reset, showToast, ask } = useNav()
  const { userName, streak, workouts, notifs } = useData()
  const unread = notifs.filter((n) => n.unread).length
  const logout = () =>
    ask({ title: 'Sair da conta?', body: 'Você vai precisar entrar de novo para ver seus treinos e sua sequência.', confirm: 'Sair', danger: true, onConfirm: () => reset('login', -1) })
  const soon = () => showToast('Em breve no protótipo ✨')

  return (
    <div className="scroll">
      <header className="hero perfil-hero">
        <div className="edit-row">
          <span style={{ width: 22, height: 22 }} />
          <p className="t-bold" style={{ fontSize: 17 }}>Perfil</p>
          <Press scale={0.85} onClick={soon} aria-label="Editar">
            <img src={editWhite} width="20" height="20" alt="" style={{ display: 'block' }} />
          </Press>
        </div>
        <motion.img
          src={avatar}
          width="120"
          height="120"
          alt=""
          className="avatar"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
        />
        <p className="t-bold" style={{ fontSize: 20 }}>{userName}</p>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>Na jornada desde março de 2025</p>
      </header>

      <Stagger className="stats">
        {[
          [statFlame, 'rgba(227,66,0,0.15)', streak, '', 'dias seguidos'],
          [statDumbbell, 'rgba(48,140,77,0.15)', workouts, '', 'treinos'],
          [statTarget, 'rgba(41,107,217,0.15)', 76, '%', 'meta do mês'],
        ].map(([ic, bg, v, suf, l]) => (
          <Item key={l} className="stat-card">
            <div className="stat-ico" style={{ background: bg }}>
              <img src={ic} width="18" height="18" alt="" />
            </div>
            <p className="t-bold" style={{ fontSize: 17 }}><CountUp to={v} suffix={suf} /></p>
            <p style={{ fontSize: 11, color: 'var(--ink-55)' }}>{l}</p>
          </Item>
        ))}
      </Stagger>

      <div className="menu-wrap">
        <div className="menu-col">
          <p className="menu-title">CONTA</p>
          <MenuGroup
            items={[
              { icon: mEdit, label: 'Editar perfil', onClick: soon },
              { icon: mBell, label: 'Notificações', badge: unread || null, onClick: () => push('notificacoes') },
              { icon: mDumbbell, label: 'Editar treino', onClick: () => push('cadastroTreino') },
              { icon: mSalad, label: 'Preferências de dieta', onClick: soon },
            ]}
          />
        </div>
        <div className="menu-col">
          <p className="menu-title">GERAL</p>
          <MenuGroup
            items={[
              { icon: mInvite, label: 'Convidar amigos', onClick: () => push('amigos') },
              { icon: mLock, label: 'Privacidade', onClick: soon },
              { icon: mHelp, label: 'Ajuda e suporte', onClick: soon },
            ]}
          />
        </div>
        <MenuGroup items={[{ icon: mLogout, label: 'Sair da conta', danger: true, onClick: logout }]} />
      </div>
    </div>
  )
}
