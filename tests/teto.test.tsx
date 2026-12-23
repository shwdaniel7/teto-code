import { expect, mock, test } from 'claude-code/testing'

const FAIXA = {
  plugin: 'teto-code', component: 'AbovePrompt', requestId: 'band', surface: 'terminal',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 100, scroll: { offset: 0, bodyRows: 19 }, view: {} },
} as const

test('ela acompanha o turno: pensa, come, erra, comemora, para e dorme', async ($, on) => {
  const relogio = mock.clock(on)
  let falha = false
  on('ui.blit', () => ({ value: {} }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('tool.call', () => (falha ? { result: 'x', isError: true } : { result: {} }) as never)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount(FAIXA)
  const tem = async (t: RegExp) => expect(await ui.find({ type: 'Text', text: t })).toBeDefined()

  await tem(/bora codar/)
  expect(await ui.find({ type: 'Image' })).toBeDefined()
  await $.turn.start({ text: 'oi', turnId: 't1' })
  await tem(/deixa comigo/)
  await $.tool.call({ tool: 'Bash', command: 'ls', description: 'Lista' })
  await tem(/deixa eu ver/)
  await tem(/1 ferramenta/)
  falha = true
  await $.tool.call({ tool: 'Bash', command: 'false' })
  await tem(/essa falhou/)
  await tem(/2 ferramentas · 1 com erro/)
  await $.turn.complete({ answer: 'ok', durationMs: 65000, isAborted: false, turnId: 't1', reason: 'answer' })
  await tem(/prontinho/)
  await tem(/levou 1min 5s/)
  await relogio.advance(4100)
  await relogio.advance(300_100)
  await tem(/zzz/)
  await ui.unmount()
})

test('a tela de inicio mostra modelo e pasta', async $ => {
  const ui = await $.ui.mount({
    plugin: 'teto-code', component: 'Welcome', requestId: 'site:welcome', surface: 'terminal',
    props: { version: '2.1.347', model: 'Opus', plan: 'Pro', cwd: '~/x', agent: null, isLive: true },
  })
  expect(await ui.find({ type: 'Text', text: /Opus · Pro/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /~\/x/ })).toBeDefined()
  await ui.unmount()
})
