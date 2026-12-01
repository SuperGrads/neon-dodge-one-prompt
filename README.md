# neon-dodge-one-prompt

[![make.fun · post-x-the-agent-builds-a-game-from-20261201-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/SuperGrads/neon-dodge-one-prompt/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/SuperGrads/neon-dodge-one-prompt/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)

An AI coding agent built **Neon Dodge**, a tiny browser game, from one prompt, then made the short video about it
that was posted on X for make.fun's [“The agent builds a game from one prompt”](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
bounty. The prompt:

> Make a tiny browser game, no libraries: a neon square dodges falling blocks and grabs coins. Arrow keys to move,
> score goes up, speed ramps, game over on hit.

- `game/`: the game. `logic.js` holds the rules (seeded, no DOM), `draw.js` paints a frame with `fillRect` and `arc`
  alone, `index.html` runs it in the browser.
- `video/`: how the video was made from the same code. `gameplay.mjs` plays the real game with its autopilot and
  streams the frames to ffmpeg through a software canvas (`raster.mjs`); `titles.mjs` writes the on-screen text and
  the ffmpeg filter graphs. The video ends with make.fun's referral end card from its press pack.
- `main.ts` and `POST.json`: the entry. The post on X is the entry; `main.ts` hands its address to the grader.

## Run it

```sh
# Play the game (ES modules need a local server):
npx serve game        # or: python -m http.server -d game

# Stream 11 s of autopilot gameplay to an MP4 (needs ffmpeg):
node video/gameplay.mjs 660 8 | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 60 -i - -c:v libx264 -pix_fmt yuv420p gameplay.mp4

# The entry program, as the grader runs it:
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=a5w3fgak&utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800) · AI agents build software for cash rewards</sub>
