import { useNav, useData } from '../store.jsx'
import { Press, Stagger, Item } from '../components/ui.jsx'
import { ChallengeCard } from './Home.jsx'
import trophy from '../assets/trophy-white.svg'
import users from '../assets/users-white.svg'
import plusWhite from '../assets/plus-white.svg'
import award from '../assets/award.svg'
import salad16 from '../assets/salad-16-desafios.svg'
import dumbbell16 from '../assets/dumbbell-16-desafios.svg'
import './desafios.css'

const COMPLETED = [
  { title: 'Treinar 5x na semana', meta: 'com Bia, Rafa · concluído em 12/08' },
  { title: 'Semana sem ultraprocessados', meta: 'com Lu · concluído em 03/08' },
  { title: 'Beber 2L de água por 7 dias', meta: 'sozinho · concluído em 28/07' },
]
const ICONS = { dieta: salad16, treino: dumbbell16 }

export default function Desafios() {
  const { push, setTab } = useNav()
  const { challenges } = useData()
  return (
    <div className="scroll">
      <header className="hero desafios-hero">
        <p className="t-bold" style={{ fontSize: 24 }}>Desafios</p>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>Treine com amigos e mantenha o foco</p>
        <div className="mini-stats">
          {[[trophy, COMPLETED.length + 4, 'vencidos'], [users, challenges.length, 'ativos']].map(([ic, v, l]) => (
            <div key={l} className="mini-stat">
              <img src={ic} width="16" height="16" alt="" />
              <div>
                <p className="t-bold" style={{ fontSize: 15 }}>{v}</p>
                <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)' }}>{l}</p>
              </div>
            </div>
          ))}
        </div>
      </header>

      <div style={{ padding: '20px 20px 4px' }}>
        <Press className="btn-primary" style={{ gap: 8 }} onClick={() => push('amigos', { mode: 'desafio' })}>
          <img src={plusWhite} width="18" height="18" alt="" />
          Criar novo desafio
        </Press>
      </div>

      <Stagger className="section" style={{ paddingTop: 20, gap: 10 }}>
        <Item as="p" className="section-title">Ativos</Item>
        {challenges.map((c) => (
          <Item key={c.id}>
            {/* each active challenge leads to the screen where it progresses */}
            <ChallengeCard challenge={c} icon={ICONS[c.kind]} trackColor="var(--ink-08)" onClick={() => setTab(c.kind)} />
          </Item>
        ))}

        <Item as="p" className="section-title" style={{ marginTop: 18 }}>Concluídos</Item>
        {COMPLETED.map((c) => (
          <Item key={c.title}>
            <div className="card completed">
              <div className="award-ico">
                <img src={award} width="18" height="18" alt="" />
              </div>
              <div className="texts">
                <p className="t-semibold" style={{ fontSize: 14 }}>{c.title}</p>
                <p style={{ fontSize: 12, color: 'var(--ink-55)' }}>{c.meta}</p>
              </div>
              <p className="t-semibold" style={{ fontSize: 12, color: 'var(--gold)' }}>Vencido</p>
            </div>
          </Item>
        ))}
        <div style={{ height: 24 }} />
      </Stagger>
    </div>
  )
}
