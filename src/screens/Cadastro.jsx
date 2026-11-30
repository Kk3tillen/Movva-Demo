import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNav, useData, firstNameFromEmail } from '../store.jsx'
import { Press, Stagger, Item, FieldError } from '../components/ui.jsx'
import Mascot from '../components/Mascot.jsx'
import { EMAIL_RE } from './Login.jsx'
import './auth.css'

const FIELDS = [
  { key: 'email', label: 'E-mail', placeholder: 'Insira um e-mail', type: 'email', autoComplete: 'email' },
  { key: 'user', label: 'Usuário', placeholder: 'Como quer ser chamado(a)', type: 'text', autoComplete: 'username' },
  { key: 'senha', label: 'Senha', placeholder: 'Mínimo de 6 caracteres', type: 'password', autoComplete: 'new-password' },
  { key: 'senha2', label: 'Repetir senha', placeholder: 'Digite a senha novamente', type: 'password', autoComplete: 'new-password' },
]

function validate(v) {
  return {
    email: !v.email.trim() ? 'Informe seu e-mail' : !EMAIL_RE.test(v.email.trim()) ? 'Esse e-mail parece incompleto' : null,
    user: v.user.trim().length < 2 ? 'Escolha um nome de usuário' : null,
    senha: v.senha.length < 6 ? 'A senha precisa ter pelo menos 6 caracteres' : null,
    senha2: v.senha2 !== v.senha ? 'As senhas não são iguais' : null,
  }
}

export default function Cadastro() {
  const { reset, back, showToast } = useNav()
  const { setUserName } = useData()
  const [v, setV] = useState({ email: '', user: '', senha: '', senha2: '' })
  const [touched, setTouched] = useState({})
  const errors = validate(v)

  const submit = (e) => {
    e.preventDefault()
    setTouched({ email: true, user: true, senha: true, senha2: true })
    if (Object.values(errors).some(Boolean)) return
    const name = firstNameFromEmail(v.email)
    setUserName(name)
    reset('tabs')
    showToast(`Conta criada! Boas-vindas ao Movva, ${name} 🦆`)
  }

  return (
    <form className="scroll auth" onSubmit={submit} noValidate>
      <Mascot width={256} height={201} top={49} />
      <motion.div
        className="signup-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.2 }}
      >
        <p className="title">Criar nova conta</p>
        <Stagger>
          {FIELDS.map((f, i) => {
            const err = touched[f.key] && errors[f.key]
            return (
              <Item key={f.key} style={{ display: 'flex', flexDirection: 'column', marginTop: i ? 16 : 0 }}>
                <label className="auth-label" htmlFor={`cad-${f.key}`}>{f.label}</label>
                <input
                  id={`cad-${f.key}`}
                  className={`auth-input signup${err ? ' invalid' : ''}`}
                  type={f.type}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder}
                  value={v[f.key]}
                  onChange={(e) => setV((s) => ({ ...s, [f.key]: e.target.value }))}
                  onBlur={() => setTouched((t) => ({ ...t, [f.key]: true }))}
                />
                <FieldError>{err}</FieldError>
              </Item>
            )
          })}
        </Stagger>
      </motion.div>
      <Press as="button" type="submit" className="auth-btn" style={{ marginTop: 32 }}>
        Criar conta
      </Press>
      <p className="auth-footer">
        <span className="t-regular">Já tem conta? </span>
        <Press as="span" className="t-semibold auth-link" onClick={back}>Entrar</Press>
      </p>
    </form>
  )
}
