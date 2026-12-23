# teto-code

Plugin que põe a Kasane Teto em pixel art em cima do prompt do Claude Code. Ela come pão enquanto um comando roda, toma susto quando dá erro e dorme se você sumir.

[English](README.md)

![A Teto comendo pão enquanto um comando roda](teto.png)

## Instalar

No prompt do Claude Code:

```
/plugin install teto-code --marketplace shwdaniel7/teto-code
```

Responda `y` para adicionar o marketplace e escolha o escopo de usuário, para ela aparecer em todas as conversas.

O desenho precisa de um terminal que mostre imagens, como kitty ou Ghostty. Nos outros aparece a palavra "teto" no lugar dela, com o mesmo texto ao lado. Os sprites foram feitos para células de 8x18 pixels, então em outras fontes ela pode sair um pouco esticada.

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

Do lado dela aparece o que o Claude está fazendo e quantas ferramentas já usou. O plugin também troca o texto de carregamento ("Mastigando pão…") e o fim da resposta ("♪ cantou por 42s"). Parada ou dormindo, ela não anima, para poupar bateria.

O plugin não acessa a rede, não lê seus arquivos e não muda as respostas do Claude.

Para esconder, clique no `[-]` ou use `ctrl+x ctrl+a`.

## Tema de cores (opcional)

O plugin não instala o tema. Copie o arquivo e escolha Teto em `/theme`:

```sh
mkdir -p ~/.claude/themes
curl -o ~/.claude/themes/teto.json https://raw.githubusercontent.com/shwdaniel7/teto-code/main/tema/teto.json
```

## Mudar as falas

As palavras do carregamento, os quadros da animação e a fala de cada ferramenta estão no começo de `hooks/register.tsx`. As outras falas ficam mais abaixo, no mesmo arquivo. Para testar uma cópia sua:

```sh
claude --plugin-dir ./teto-code
claude plugin test ./teto-code
```

## Créditos

Os sprites são do [tetoOS](https://github.com/saxxumm/tetoOS), de saxxumm, sob licença MIT (`LICENSE-tetoOS`). Kasane Teto pertence à TWINDRILL. Este é um projeto de fã, sem vínculo com ela nem com a Anthropic.

Código sob a licença [MIT](LICENSE).
