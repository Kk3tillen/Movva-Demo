# Movva: protótipo mobile

Protótipo navegável do app **Movva**, feito com **React + Vite + Framer Motion** a partir do design no Figma.
Ele foi pensado para rodar no celular em tela cheia.

## Requisitos

- [Node.js](https://nodejs.org/) 18 ou mais recente (testado com o 20)
- npm (já vem com o Node)

Para conferir se estão instalados:

```bash
node -v
npm -v
```

## Como executar

```bash
# 1. entre na pasta do projeto
cd Movva-demo

# 2. instale as dependências (só na primeira vez)
npm install

# 3. rode o servidor de desenvolvimento
npm run dev
```

Depois abra **http://localhost:5173** no navegador do computador.

> No computador, o protótipo aparece dentro de uma "moldura" de celular.
> Para ver como no aparelho, abra o DevTools (F12) e ative o modo dispositivo (Ctrl+Shift+M).

## Testar no celular (mesma rede Wi-Fi)

1. Conecte o computador e o celular **na mesma rede Wi-Fi**.
2. Rode o servidor liberado para a rede:

   ```bash
   npm run dev -- --host
   ```

3. O terminal vai mostrar dois endereços:

   ```
   ➜  Local:   http://localhost:5173/
   ➜  Network: http://192.168.x.x:5173/
   ```

4. No celular, abra o endereço da linha **Network**.

**Não abriu no celular?**
- Confira se os dois aparelhos estão mesmo na mesma rede (Wi-Fi de visitante costuma isolar os dispositivos).
- O firewall do computador pode estar bloqueando a porta 5173. No Ubuntu, libere com:
  ```bash
  sudo ufw allow 5173/tcp
  ```

## Tela cheia (sem as barras do navegador)

Adicione o protótipo à tela inicial e abra pelo ícone do pato 🦆:

- **iPhone (Safari):** botão Compartilhar → **Adicionar à Tela de Início**.
- **Android (Chrome):** menu ⋮ → **Adicionar à tela inicial**.

> **Atenção no Android:** como o endereço é `http` (e não `https`), o Chrome pode abrir o atalho
> com a barra de endereço visível. No iPhone, a tela cheia funciona normalmente mesmo com `http`.

## Gerar a versão final (build)

```bash
npm run build     # gera os arquivos otimizados na pasta dist/
npm run preview   # serve o build localmente para conferir
```

Para testar o build no celular, use `npm run preview -- --host`.
A pasta `dist/` pode ser publicada em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages…).
Com HTTPS, a instalação em tela cheia também funciona no Android.

## Fluxo do protótipo

| Tela | Como chegar |
|---|---|
| Login | tela inicial; já vem preenchido (ana@movva.app), é só tocar em **Entrar** |
| Cadastro | link **Cadastre-se** no Login (valida os campos; **Entrar** volta ao Login) |
| Home, Treino, Dieta, Desafios, Perfil | barra de navegação inferior |
| Treino (card expandido) | toque em um exercício |
| Editar treino | **Editar treino** no Treino ou Perfil → Editar treino |
| Registrar / editar refeição | **+ Registrar refeição** na Home, **+ Adicionar refeição** na Dieta ou toque numa refeição |
| Notificações | badge **dias seguidos** na Home ou Perfil → Notificações |
| Novo desafio | **Criar novo desafio** em Desafios |
| Adicionar amigos | Perfil → Convidar amigos |

## Princípios de UX aplicados

| Princípio | Como aparece no protótipo |
|---|---|
| Comunicação | toasts após cada ação, mensagens de erro nos campos, estados vazios ("nenhum alimento encontrado"), números calculados a partir dos dados reais |
| Consistência | mesma barra superior em todas as telas internas, um único botão principal por tela no rodapé, textos em português com a mesma capitalização |
| Tolerância | **Desfazer** ao remover itens, confirmação antes de sair da conta, descartar edições ou finalizar treino incompleto, treino não conta duas vezes no mesmo dia |
| Evolução | dicas contextuais que somem depois que a pessoa aprende o gesto; saudação da Home e números do Perfil mudam conforme o progresso |
| Engajamento | celebração a cada exercício concluído, sequência 🔥 que cresce, desafios que avançam com os treinos |
| Simplicidade | ações duplicadas removidas; só fica tocável o que leva a algum lugar |

Os dados são de exemplo e ficam só na memória: ao recarregar a página, tudo volta ao estado inicial.

## Estrutura do projeto

```
Movva-demo/
├── index.html              # metatags de tela cheia / tela inicial
├── public/                 # manifest e ícones do app
└── src/
    ├── App.jsx             # navegação e transições de slide
    ├── store.jsx           # estado do app e dados de exemplo
    ├── styles.css          # cores e estilos globais (tokens do Figma)
    ├── assets/             # ícones e imagens exportados do Figma
    ├── components/         # botões com efeito de pressão, barra de navegação etc.
    └── screens/            # uma tela por arquivo
```
