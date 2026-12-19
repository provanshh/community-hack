# Pitch: video and deck

| File | What it is |
| --- | --- |
| `Living-Textbook-Pitch.mp4` | 3 min 4 s pitch video, 1920×1080, light theme, English narration (Windows voice "Microsoft Mark"), burned-in English subtitles, original background music that ducks under the voice |
| `Living-Textbook-Pitch.srt` | the same subtitles as a separate file (for YouTube or other players) |
| `Living-Textbook-Pitch.pptx` | 16-slide deck, 16:9, with slide transitions and entrance animations (they play by themselves when a slide opens) |

**Team:** Vansh Singla ([linkedin.com/in/provanshh](https://www.linkedin.com/in/provanshh)) and Amulya Singla ([in.linkedin.com/in/amulyasingla](https://in.linkedin.com/in/amulyasingla))

## Video storyboard

| Time | Scene |
| --- | --- |
| 0:00 | Hook: "Every student has a textbook. But a printed page can't move, talk or answer." |
| 0:07 | Reveal: point your phone, the page comes alive |
| 0:15 | The problem: four cards, then the "what happens today" flowchart |
| 0:36 | The solution flowchart: page → phone → Gemini AI → five outcomes |
| 0:47 | Demo (real app recordings): scan, voice tutor, what-if sliders, 3D models, every subject, story films, the website |
| 1:47 | Trust: how numbers are checked, with test results |
| 1:59 | Community impact |
| 2:12 | Business model |
| 2:24 | Market size |
| 2:35 | Dubai expansion |
| 2:47 | Roadmap |
| 2:55 | Close and team |

The app footage comes from real recordings of the app (`apps/web/public/home`) and screenshots of the site running locally. Market figures: MarketsandMarkets (global edtech), Global Industry Analysts (AR in education), IMARC Group (UAE edtech), KHDA (Dubai private schools).

## Build them again

Needs Node 24, ffmpeg, and Playwright's Chromium (`cd apps/server && npx playwright install chromium`).

```bash
node pitch/src/music.mjs pitch/assets/music.wav 184            # original music, synthesised
# clip frames: see pitch/assets/frames (ffmpeg -i <clip>.mp4 -vf fps=30 frames/<name>/%04d.jpg)
node pitch/src/render.mjs preview 10 60 120                    # check stills
node pitch/src/render.mjs video                                # the MP4 and SRT
pwsh pitch/src/voice.ps1 -Voice "Microsoft Mark"               # narration, one clip per subtitle (Windows)
FFMPEG=ffmpeg node pitch/src/mix.mjs                           # voice + ducked music onto the MP4
PPTX_LIB=<folder with pptxgenjs + jszip> node pitch/src/deck.mjs   # the PPTX
```
