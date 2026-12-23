# teto-code

A Kasane Teto em pixel art dentro do Claude Code. Ela fica em cima do prompt e muda de expressão conforme o Claude trabalha.

*A pixel-art Kasane Teto that lives above your Claude Code prompt and reacts to what Claude is doing. Her lines are in Brazilian Portuguese.*

![A Teto comendo pão enquanto um comando roda](teto.png)

## Instalar

No prompt do Claude Code:

```
/plugin install teto-code --marketplace shwdaniel7/teto-code
```

Responda `y` para adicionar o marketplace e escolha o escopo de usuário, para ela aparecer em todas as conversas.

O desenho precisa de um terminal que mostre imagens, como **kitty** ou **Ghostty**. Nos outros, aparece a palavra "teto" no lugar dela, com o mesmo texto ao lado. O tamanho foi pensado para células de 8x18 pixels, então em outras fontes ela pode sair um pouco esticada.

## O que ela faz

| Situação | Teto |
|---|---|
| Claude pensando | pisca e fala |
| Usando uma ferramenta | come pão |
| Claude fez uma pergunta | dá uma piscadinha |
| Terminou | comemora e mostra o tempo |
| Uma ferramenta falhou | toma um susto |
| Você interrompeu | fica tonta |
| 5 minutos parada | dorme |

Ao lado aparecem o que está sendo feito e quantas ferramentas foram usadas. A tela de início, o texto de carregamento ("Mastigando pão…") e o fim da resposta ("♪ cantou por 42s") também mudam. Parada ou dormindo, ela não anima, para poupar bateria.

O mod não acessa a rede, não lê seus arquivos e não muda as respostas do Claude.

**Esconder:** clique no `[-]` ou use `ctrl+x ctrl+a`.

## Tema de cores (opcional)

O plugin não instala o tema. Copie o arquivo e escolha **Teto** em `/theme`:

```sh
mkdir -p ~/.claude/themes
curl -o ~/.claude/themes/teto.json https://raw.githubusercontent.com/shwdaniel7/teto-code/main/tema/teto.json
```

## Mudar as falas

As falas, as palavras do carregamento e os quadros da animação estão no começo de `hooks/register.tsx`. Para testar uma cópia sua:

```sh
claude --plugin-dir ./teto-code
claude plugin test ./teto-code
```

## Créditos

Os sprites são do [tetoOS](https://github.com/saxxumm/tetoOS), de saxxumm, sob licença MIT (`LICENSE-tetoOS`). Kasane Teto pertence à TWINDRILL. Este é um projeto de fã, sem vínculo com ela nem com a Anthropic.

Código sob a licença [MIT](LICENSE).
