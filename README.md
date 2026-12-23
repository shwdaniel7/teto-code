# teto-code

[Português](README.pt-BR.md)

A Claude Code plugin that puts a pixel-art Kasane Teto above your prompt. She eats bread while a command runs, jumps when something fails and falls asleep if you wander off.

Her lines are in Brazilian Portuguese for now. You can [change them](#changing-her-lines).

![Teto eating bread while a command runs](teto.png)

## Install

In the Claude Code prompt:

```
/plugin install teto-code --marketplace shwdaniel7/teto-code
```

Answer `y` to add the marketplace, then pick the user scope so she shows up in every conversation.

You need a terminal that can display images, such as kitty or Ghostty. Anywhere else you get the word "teto" in her place, with the same text next to it. The sprites were made for 8x18 pixel cells, so she may look a bit stretched with other fonts.

## What she does

| When | Teto |
|---|---|
| Claude is thinking | blinks and talks |
| Claude is using a tool | eats bread |
| Claude asks you something | winks |
| Claude is done | cheers and shows how long it took |
| A tool fails | gets a scare |
| You interrupt | gets dizzy |
| 5 minutes idle | sleeps |

Next to her you see what Claude is doing and how many tools it has used. The plugin also replaces the loading text ("Mastigando pão…", chewing bread) and the end of each reply ("♪ cantou por 42s", sang for 42s). She doesn't animate while idle or asleep, to save battery.

The plugin doesn't use the network, read your files or change Claude's replies.

To hide her, click `[-]` or press `ctrl+x ctrl+a`.

## Color theme (optional)

The plugin doesn't install the theme. Copy the file and pick Teto in `/theme`:

```sh
mkdir -p ~/.claude/themes
curl -o ~/.claude/themes/teto.json https://raw.githubusercontent.com/shwdaniel7/teto-code/main/tema/teto.json
```

## Changing her lines

The loading words, the animation frames and the line for each tool are at the top of `hooks/register.tsx`. The other lines are further down in the same file. To try your own copy:

```sh
claude --plugin-dir ./teto-code
claude plugin test ./teto-code
```

## Credits

The sprites come from [tetoOS](https://github.com/saxxumm/tetoOS) by saxxumm, under the MIT license (`LICENSE-tetoOS`). Kasane Teto belongs to TWINDRILL. This is a fan project, not affiliated with TWINDRILL or Anthropic.

The code is under the [MIT](LICENSE) license.
