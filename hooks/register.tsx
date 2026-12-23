import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Estado, Humor } from '../types'
import { SPRITES } from './sprites.ts'
import type { Sprite } from './sprites.ts'

const VERMELHO = '#d9201f'
const CLARO = '#d8d0d4'
const CINZA = '#948697'

const INICIAL: Estado = { humor: 'parada', fala: 'oi! bora codar?', detalhe: '', ferramentas: 0, erros: 0 }
const estado = atom({ plugin: 'teto-code', key: 'estado' } as const, INICIAL)

// quadros de cada humor; mais de um = animado
const QUADROS: Record<Humor, readonly Sprite[]> = {
  parada: ['idle'],
  pensando: ['idle', 'idle', 'idle', 'blink', 'talk', 'idle', 'talk'],
  ferramenta: ['eat', 'chew'],
  pergunta: ['wink'],
  pronto: ['cheer', 'happy'],
  erro: ['shock'],
  interrompida: ['dizzy'],
  dormindo: ['sleep'],
}

const PALAVRAS = ['Mastigando pão', 'Girando os drills', 'Afinando a voz', 'Cantando baixinho', 'Ensaiando o refrão', 'Assando a baguete', 'Pensando com carinho', 'Aquecendo a garganta']

const FALAS: Record<string, string> = {
  Bash: 'rodando comando',
  Read: 'lendo arquivo',
  Edit: 'editando arquivo',
  Write: 'escrevendo arquivo',
  Skill: 'consultando uma skill',
  Agent: 'chamando ajuda',
  WebSearch: 'pesquisando na web',
  AskUserQuestion: 'me responde aqui?',
}

const imagem = (nome: Sprite) => ({ png: SPRITES[nome] })

const curto = (texto: string, max: number) => (texto.length > max ? `${texto.slice(0, max - 1)}…` : texto)

const duracao = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000))

  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}min ${s % 60}s`
}

// so o que ja aparece na linha da ferramenta: descricao do comando ou nome do arquivo
const detalheDe = (e: object) => {
  const dados = e as Record<string, unknown>

  if (typeof dados.description === 'string') return dados.description.split('\n')[0] ?? ''
  if (typeof dados.file_path === 'string') return dados.file_path.split('/').pop() ?? ''

  return ''
}

let relogio: Timer | undefined
let espera: Timer | undefined
let site: string | undefined

// muda o humor e cuida da animacao; parada nao gasta nada
async function muda($: EngineInterface, humor: Humor, novo: (antes: Estado) => Partial<Estado>): Promise<void> {
  await update($, estado, antes => ({ ...antes, humor, ...novo(antes) }))
  // depois da espera acima, tudo e sincrono: nunca sobra um relogio antigo
  relogio?.cancel()
  espera?.cancel()
  relogio = espera = undefined
  const quadros = QUADROS[humor]

  if (quadros.length > 1) {
    let i = 0
    relogio = $.clock.every(450, () => {
      i = (i + 1) % quadros.length
      const quadro = quadros[i]

      if (site !== undefined && quadro !== undefined) {
        void $.ui.blit({ requestId: site, key: 'teto', source: imagem(quadro) }).catch(() => undefined)
      }
    })
  }

  if (humor === 'pronto') {
    espera = $.clock.after(4000, () => void muda($, 'parada', () => ({})))
  } else if (humor === 'parada' || humor === 'erro' || humor === 'interrompida') {
    espera = $.clock.after(300_000, () => void muda($, 'dormindo', () => ({ fala: 'zzz... me chama', detalhe: '' })))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await muda($, 'parada', () => INICIAL)

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      await muda($, 'pensando', () => ({ fala: 'deixa comigo', detalhe: '', ferramentas: 0, erros: 0 }))
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)

    const fala = FALAS[e.tool] ?? 'usando ferramenta'
    await muda($, e.tool === 'AskUserQuestion' ? 'pergunta' : 'ferramenta', antes => ({
      fala,
      detalhe: detalheDe(e),
      ferramentas: antes.ferramentas + 1,
    }))
    const saida = await next(e)

    if (saida.deny !== undefined || saida.isError === true) {
      await muda($, 'erro', antes => ({ fala: 'eita, essa falhou', erros: antes.erros + 1 }))
    } else {
      await muda($, 'pensando', () => ({ fala: 'hmm, deixa eu ver', detalhe: '' }))
    }

    return saida
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      const tempo = `levou ${duracao(e.durationMs)}`

      if (e.reason === 'answer') await muda($, 'pronto', () => ({ fala: 'prontinho!', detalhe: tempo }))
      else if (e.reason === 'aborted') await muda($, 'interrompida', () => ({ fala: 'ué, parei', detalhe: tempo }))
      else await muda($, 'erro', () => ({ fala: 'não consegui terminar', detalhe: tempo }))
    }

    return next(e)
  })

  // --- ela, acima do prompt ---
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.hasSurvey || e.props.maxRows < 6 || e.props.bodyColumns < 40) return next(e)

    const agora = await read($, estado)
    site = e.requestId
    const { Box, Image, Text } = $.ui.resolve(e)
    const largura = e.props.bodyColumns - 12
    const n = agora.ferramentas
    const conta = n === 0 ? '' : `${n} ${n === 1 ? 'ferramenta' : 'ferramentas'}${agora.erros > 0 ? ` · ${agora.erros} com erro` : ''}`

    return (
      <Box flexDirection="row">
        <Image key="teto" source={imagem(QUADROS[agora.humor][0] ?? 'idle')} columns={8} rows={4} alt="teto" />
        <Box flexDirection="column" marginLeft={2} justifyContent="center">
          <Text>
            <Text color={VERMELHO} bold>teto </Text>
            <Text color={CLARO}>{agora.fala}</Text>
          </Text>
          <Text color={CINZA}>{curto(agora.detalhe, largura) || ' '}</Text>
          <Text color={CINZA}>{conta || ' '}</Text>
        </Box>
      </Box>
    )
  })

  // --- palavras do spinner e fim de turno ---
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    const soma = [...e.props.word].reduce((s, c) => s + c.charCodeAt(0), 0)

    return next({ ...e, props: { ...e.props, word: PALAVRAS[soma % PALAVRAS.length] ?? e.props.word } })
  })

  on('ui.render', { component: 'TurnDuration' }, ($, e, next) => {
    if (e.props.waitingFor !== undefined || e.props.isExpanded === true) return next(e)

    const { Text } = $.ui.resolve(e)

    return <Text color={CINZA}>♪ cantou por {duracao(e.props.durationMs)}</Text>
  })

  // --- tela de inicio ---
  on('ui.render', { component: 'Welcome' }, ($, e, next) => {
    if (e.surface !== 'terminal') return next(e)

    const { Box, Image, Text } = $.ui.resolve(e)
    const { version, model, plan, cwd } = e.props

    return (
      <Box flexDirection="row">
        <Image source={imagem('happy')} columns={8} rows={4} alt="teto" />
        <Box flexDirection="column" marginLeft={2}>
          <Text>
            <Text color={VERMELHO} bold>Teto Code </Text>
            <Text color={CINZA}>Claude Code v{version}</Text>
          </Text>
          <Text color={CLARO}>{[model, plan].filter(Boolean).join(' · ') || ' '}</Text>
          <Text color={CINZA}>{cwd || ' '}</Text>
        </Box>
      </Box>
    )
  })
}
