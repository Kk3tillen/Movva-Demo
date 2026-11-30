import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNav, useData, firstNameFromEmail } from '../store.jsx'
import { Press, FieldError } from '../components/ui.jsx'
import Mascot from '../components/Mascot.jsx'
import './auth.css'

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { reset, push, showToast } = useNav()
  const { setUserName } = useData()
  // pre-filled so the prototype can still be entered with one tap
  const [email, setEmail] = useState('ana@movva.app')
  const [senha, setSenha] = useState('movva123')
  const [tried, setTried] = useState(false)
  const [showPw, setShowPw] = useState(false)

  const errors = {
    email: !email.trim() ? 'Informe seu e-mail' : !EMAIL_RE.test(email.trim()) ? 'Esse e-mail parece incompleto (ex: nome@email.com)' : null,
    senha: !senha ? 'Informe sua senha' : null,
  }
  const enter = (e) => {
    e.preventDefault()
    setTried(true)
    if (errors.email || errors.senha) return
    const name = firstNameFromEmail(email)
    setUserName(name)
    reset('tabs')
    showToast(`Que bom te ver de novo, ${name}! 🦆`)
  }

  return (
    <div className="scroll auth">
      <Mascot width={292} height={229} top={59} />
      <motion.p
        className="auth-tagline t-light"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        Junte-se ao movimento!<br />Seja Movva
      </motion.p>

      <form className="auth-form login" onSubmit={enter} noValidate>
        <label className="auth-label" htmlFor="login-email">E-mail</label>
        <input
          id="login-email"
          className={`auth-input login${tried && errors.email ? ' invalid' : ''}`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Informe o seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <FieldError>{tried && errors.email}</FieldError>

        <label className="auth-label" htmlFor="login-senha" style={{ marginTop: 16 }}>Senha</label>
        <div className="pw-wrap">
          <input
            id="login-senha"
            className={`auth-input login${tried && errors.senha ? ' invalid' : ''}`}
            type={showPw ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Informe a sua senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)}>
            {showPw ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <FieldError>{tried && errors.senha}</FieldError>
        <Press as="span" className="auth-forgot" onClick={() => showToast('Enviamos um link de recuperação para seu e-mail 📩')}>
          Esqueci minha senha
        </Press>

        <Press as="button" type="submit" className="auth-btn" style={{ marginTop: 36 }}>
          Entrar
        </Press>
      </form>

      <p className="auth-footer">
        <span className="t-regular">Ainda não tem conta? </span>
        <br />
        <Press as="span" className="t-semibold auth-link" onClick={() => push('cadastro')}>
          Cadastre-se
        </Press>
      </p>
    </div>
  )
}
