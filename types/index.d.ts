export type Humor = 'parada' | 'pensando' | 'ferramenta' | 'pergunta' | 'pronto' | 'erro' | 'interrompida' | 'dormindo'
export type Estado = { humor: Humor; fala: string; detalhe: string; ferramentas: number; erros: number }

declare module 'claude-code' {
  interface PluginState {
    'teto-code': { estado: Estado }
  }
}
