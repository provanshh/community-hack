# Living Textbook

**Point your phone at a page of any printed book, and the page comes alive on the paper.**

### Video: https://youtu.be/JAPdky2LzR0
### Pitch Deck: https://canva.link/5u2cv0ybkhpc1dv
### Live: https://living-book-945707801757.asia-south1.run.app/

The drawing on the page starts to move (augmented reality in the browser, no app to install), a voice tutor explains it and stops when you ask a question, sliders turn the idea into a small simulation, and a quiz checks what you remember. Story pages become short films that you can steer.

**Team:** Vansh Singla and Amulya Singla

> **In one line:** students memorise flat textbook pages because nobody shows them the idea move. Living Textbook makes the page itself move, explain itself out loud, and check its own numbers, from nothing more than a phone camera.

| Problem | Our answer |
| --- | --- |
| Diagrams are frozen on paper | The printed diagram animates **on the paper** (AR in the browser) |
| No tutor at home | A **voice tutor** that explains step by step and can be interrupted |
| Reading is passive | **"What if?" sliders** and a quiz made from the page |
| AI can get numbers wrong | Every number is **checked against the printed page** and shown as checked |
| English-only, one-size-fits-all | Works **in the language of the book** (Hindi first), with accessibility modes |
| Stories are text-only for young readers | Story pages become **short films** with choices and characters you can talk to |

**Setting up keys:** see [API_KEYS.md](API_KEYS.md) (about 10 minutes).

---

## Contents

1. [The problem](#1-the-problem)
2. [Our solution](#2-our-solution)
3. [What a reader sees](#3-what-a-reader-sees)
4. [Architecture](#4-architecture)
5. [How a page becomes a lesson](#5-how-a-page-becomes-a-lesson)
6. [How a story page becomes a film](#6-how-a-story-page-becomes-a-film)
7. [Can you trust it? Checking every number](#7-can-you-trust-it-checking-every-number)
8. [Tech stack](#8-tech-stack)
9. [Run it on your computer](#9-run-it-on-your-computer)
10. [API keys and configuration](#10-api-keys-and-configuration)
11. [Project layout](#11-project-layout)
12. [Tests](#12-tests)
13. [Deploy to Cloud Run](#13-deploy-to-cloud-run)
14. [Team and credits](#14-team-and-credits)

---

## 1. The problem

| | |
| --- | --- |
| **Printed pages are static** | A textbook shows a pendulum as one frozen drawing. Students memorise what they could understand by seeing it move and by changing it. |
| **Most students have no tutor or lab** | Many students have no one at home to explain a hard page, and no lab to try the experiment. But almost every student has a textbook. |
| **AI tutors are not trusted** | Chat tutors explain in words, away from the book, and they can get numbers wrong without anyone noticing. A tutor that is wrong 5% of the time is not safe for a child's exam. |
| **Language and access** | Many readers learn in Hindi or another language, and many have colour blindness, dyslexia, low vision or hearing loss. Most tools are English-first and one-size-fits-all. |

```mermaid
mindmap
  root((Static pages))
    Hard to picture
      Frozen diagrams
      No experiments at home
    No one to ask
      No tutor
      Questions go unanswered
    Hard to trust AI
      Numbers can be wrong
      Answers drift from the syllabus
    Not for every learner
      English first
      No accessibility modes
```

**Who feels it:** school students (classes 6 to 12) studying alone, parents helping with homework, teachers without lab equipment, children learning to read, and readers in Indian languages.

```mermaid
flowchart LR
    S["👩‍🎓 Student alone<br/>with a textbook"] --> P1["Reads a flat diagram"]
    P1 --> P2["Does not understand"]
    P2 --> P3{"Anyone to ask?"}
    P3 -->|"no tutor, no lab"| P4["Memorises without understanding"]
    P3 -->|"generic AI chat"| P5["Answer away from the book,<br/>numbers may be wrong"]
    P4 --> R["❌ Weak understanding,<br/>low confidence"]
    P5 --> R
```

## 2. Our solution

Living Textbook uses the book the student already owns as the interface.

- **Any page, nothing prepared.** Nothing is made in advance. Every lesson comes from the photo the camera takes, in about 7 seconds to the first moving drawing and about 11 seconds to a checked lesson.
- **On the paper, not on a screen.** The lesson is drawn over the real page with image tracking, so the printed diagram itself moves.
- **A tutor you can interrupt.** A live voice tutor explains step by step; you can stop it and ask a question out loud.
- **"What if?" sliders.** Change a value from the page (the length of a pendulum, the voltage of a cell) and the drawing and numbers change with it.
- **Checked against the book.** A second model reads every printed number and checks the lesson against it. The reader can tap a green check and see each number that was compared.
- **Stories become films.** A story page turns into a short film in the book's own art style, with a choice at the turning point and characters you can talk to.
- **In the language of the book**, with modes for colour blindness, dyslexia, low vision and hearing.
- **For teachers and developers.** Teachers can turn a page or a chapter into a video for class. Other learning apps can add the scanner with one script tag, or call the REST API with an SDK.

```mermaid
flowchart LR
    A["📖 Printed page"] -->|"phone camera"| B["Living Textbook"]
    B --> C["🎞️ Moving diagram on the paper (AR)"]
    B --> D["🗣️ Voice tutor you can interrupt"]
    B --> E["🎚️ What-if sliders"]
    B --> F["✅ Every number checked"]
    B --> G["📝 Quiz from the page"]
    B --> H["🎬 Story film with choices"]
```

**Why it is different:** it starts from the book the student already owns, it needs no app install (a phone browser is enough), nothing is prepared in advance (any page works), and it shows its own proof that the numbers are right.

## 3. What a reader sees

```mermaid
journey
    title A student with a science page
    section Scan
      Open /scan in the phone browser: 5: Student
      Point at the page: 5: Student
      "Reading the page" with pencil marks: 4: App
    section Learn
      The diagram moves on the paper: 5: App
      Tutor explains step by step: 5: App
      Student asks a question out loud: 5: Student
      Moves a slider, the numbers change: 5: Student
    section Check
      Taps the green check, sees the numbers compared: 4: Student
      Takes a short quiz: 4: Student
      Progress is saved: 4: App
```

## 4. Architecture

One Node.js service on Cloud Run serves the web app and runs everything on the server. All AI work is done by Google Gemini models.

```mermaid
flowchart TB
    subgraph Client["📱 Browser (phone or laptop) — apps/web"]
        Scanner["Scanner + AR tracking<br/>(MindAR, TensorFlow.js)"]
        Player["Lesson player<br/>(PixiJS 2D, Three.js 3D)"]
        Tutor["Voice tutor UI<br/>(Web Audio)"]
        Books["Library, search,<br/>story player, dashboard"]
    end

    subgraph Server["☁️ Cloud Run service — apps/server (Hono on Node 24)"]
        API["REST API + SSE stream"]
        Pipeline["Lesson pipeline<br/>pipeline.ts"]
        Verify["Checker<br/>verify.ts"]
        Story["Story engine<br/>story/*"]
        LiveProxy["Gemini Live proxy<br/>live.ts (WebSocket)"]
        Match["Page recognition + search<br/>search/*, library/*"]
        DevAPI["Developer API + keys<br/>devapi.ts, packages/sdk"]
    end

    subgraph Google["Google Cloud"]
        Gemini["Gemini on Vertex AI<br/>(Flash-Lite, Flash, Gemini 4, TTS, Live,<br/>Embedding, image, video)"]
        Firestore[("Firestore<br/>lessons, films, progress,<br/>page index, API keys")]
        GCS[("Cloud Storage<br/>images, audio, video")]
        BQ[("BigQuery<br/>learning events")]
        Auth["Firebase Auth<br/>Google sign-in"]
        Tasks["Cloud Tasks<br/>long jobs"]
    end

    Scanner -->|"page photo"| API
    API --> Pipeline --> Verify
    API --> Story
    API --> Match
    Tutor <-->|"WebSocket audio"| LiveProxy
    Pipeline -->|"SSE events"| Player
    Pipeline & Verify & Story & Match & LiveProxy --> Gemini
    Server --> Firestore
    Server --> GCS
    Server --> BQ
    Client --> Auth
    Story --> Tasks
```

On your own computer the same server runs without Firestore, Cloud Storage or BigQuery: it keeps everything in a local `.data` folder (`apps/server/src/store.ts`). Only the AI calls need Google.

## 5. How a page becomes a lesson

The pipeline (`apps/server/src/pipeline.ts`) runs its stages in parallel wherever it can and streams events to the phone, so the reader is never looking at a blank wait. Every stage has a fallback, so the reader always ends with something that works.

```mermaid
sequenceDiagram
    autonumber
    participant P as 📱 Phone
    participant S as Server (pipeline.ts)
    participant T as Triage (Flash-Lite)
    participant Q as Quick read (Flash-Lite)
    participant X as Careful read (Flash)
    participant SC as Scene writer
    participant V as Checker (Flash)
    participant A as TTS

    P->>S: POST /api/experiences (page photo)
    par in parallel
        S->>T: Is this a clear page? Which kind?
        S->>Q: Title, subject, language, the figure's box
        S->>X: Read every printed number and label
    end
    T-->>S: ok / refuse a blurred or dark photo
    Q-->>S: quick read
    S-->>P: event: "Found the picture" + pencil marks
    S->>SC: write scene v1 (fast model)
    SC-->>S: scene v1
    S-->>P: event: scene v1 — the drawing starts to move (~7 s)
    X-->>S: printed values
    S->>V: check the scene against the printed values
    V-->>S: verdict per number
    S-->>P: event: checked lesson (~11 s)
    S->>SC: richer scene v2 (Gemini 4)
    S->>A: narration audio
    S-->>P: event: scene v2 + audio
    S->>S: save lesson, write quiz in the background
```

A lesson is a **scene**: a JSON description of shapes, labels, motions, variables and narration steps, defined in `packages/scene`. The server and the app share this format, so the server can check, lay out and repair a scene before the phone ever draws it.

```mermaid
flowchart LR
    Photo["Page photo"] --> Triage{"Clear page?"}
    Triage -->|no| Refuse["Friendly message:<br/>'move closer / more light'"]
    Triage -->|yes| Read["Quick read + careful read"]
    Read --> Scene["Scene JSON<br/>(packages/scene)"]
    Scene --> Layout["Layout: keep labels off<br/>the printed ink"]
    Layout --> Check["Check numbers<br/>against the page"]
    Check -->|issues| Repair["Repair or fall back"] --> Check
    Check -->|ok| Lesson["Lesson: AR + tutor + sliders + quiz"]
```

## 6. How a story page becomes a film

```mermaid
flowchart LR
    Pages["Story page photos"] --> Plan["plan.ts<br/>Gemini 4 Argon plans the film:<br/>cast, shots, one choice"]
    Plan --> Art["art.ts<br/>crops printed pictures,<br/>draws frames in the book's style"]
    Art --> Media["media.ts<br/>video per shot, voices (TTS), music"]
    Media --> Film["film.ts<br/>ffmpeg puts the film together"]
    Film --> Review["review.ts<br/>Gemini watches the film<br/>and scores each shot"]
    Review -->|"weak shots"| Media
    Review -->|"good"| Share["Saved once, shared:<br/>the next reader of that page<br/>gets it in seconds"]
```

## 7. Can you trust it? Checking every number

The checker (`apps/server/src/verify.ts`) compares every value in the lesson with what is printed on the page, and the reader can see the result.

```mermaid
flowchart TB
    Printed["Values printed on the page<br/>(careful read)"] --> Compare
    LessonVals["Values used in the lesson"] --> Compare
    Compare{"Same value<br/>and unit?"}
    Compare -->|yes| Green["✅ shown as checked"]
    Compare -->|no| Fix["Lesson repaired or<br/>the value hidden"]
    Compare -->|"model fails"| Grade["Second opinion:<br/>Decisions API grades the lesson"]
```

The project's own evaluation (`eval/`) measured: every key number on 10 test pages read right (27 of 27), all 234 planted mistakes caught, and no photo matched to the wrong library page (283 test photos).

There is also a safety layer (`apps/server/src/safety.ts`, `guard.ts`) that refuses non-page photos and unsafe content, and per-reader daily limits (`quota.ts`).

## 8. Tech stack

| Layer | Technology |
| --- | --- |
| Web app | React 19, Vite, React Router, Zustand |
| Drawing | PixiJS (2D lessons), Three.js (3D models) |
| AR | MindAR image tracking, TensorFlow.js |
| Server | Node.js 24, Hono, WebSocket (`ws`), Zod |
| AI | Google Gemini via `@google/genai` (Vertex AI or Gemini API key) |
| Data | Firestore, Cloud Storage, BigQuery (production); local disk (development) |
| Auth | Firebase Authentication (Google sign-in) |
| Media | sharp, ffmpeg, poppler (PDF pages), Playwright (rendering) |
| Hosting | Docker, Google Cloud Run, Cloud Tasks |
| Tests | Vitest (485 tests across 4 packages) |

## 9. Run it on your computer

**You need:** Node.js 24 or newer, and pnpm 9 (`npm install -g pnpm@9.4.0`).

```bash
# 1. install
pnpm install

# 2. build the SDK and the web app (the server serves both)
pnpm --filter @living-textbook/sdk build
pnpm --filter @living-book/web build

# 3. add your keys (see section 10)
cp apps/server/.env.example apps/server/.env.local
#   then edit apps/server/.env.local

# 4. start the server
cd apps/server
pnpm exec tsx src/index.ts
```

On Windows PowerShell, step 3 is `Copy-Item apps/server/.env.example apps/server/.env.local`.

Then open http://localhost:8080.

- No camera on your computer? Open http://localhost:8080/scan?sim=0.3 for a simulated camera.
- To test on a phone, the page must be served over HTTPS (phones only allow the camera on secure pages). Deploy to Cloud Run (section 13) or use a tunnel such as `cloudflared tunnel --url http://localhost:8080`.
- Without any key the site still opens (home, books, diagrams, developer pages); making a new lesson or film needs a key.

### Status (checked 20 December 2026)

| Part | Status |
| --- | --- |
| Install, build (SDK, web, server) | ✅ works |
| TypeScript check, all packages | ✅ no errors |
| Tests | ✅ 485 pass (one image test can time out on a busy machine; it passes when run again) |
| Server start, all pages (home, scan, books, diagrams, developers, SDK) | ✅ works without keys |
| Making a lesson, tutor, story films | 🔑 needs a key: [API_KEYS.md](API_KEYS.md) |

## 10. API keys and configuration

Step-by-step instructions with links: **[API_KEYS.md](API_KEYS.md)**.

All settings live in `apps/server/.env.local` (a template is in [`apps/server/.env.example`](apps/server/.env.example)). Git ignores `.env.local`.

| Variable | Needed? | What it is |
| --- | --- | --- |
| `GCP_PROJECT` | **Option A** (recommended) | Your Google Cloud project with the **Vertex AI API** enabled. Sign in once with `gcloud auth application-default login`, or set `LB_USE_GCLOUD_TOKEN=1` to use `gcloud auth login`. All features work. |
| `GEMINI_API_KEY` | **Option B** (quick start) | A Gemini API key from https://aistudio.google.com/apikey. With no `GCP_PROJECT`, every AI call goes through this key. With a project, it is used only for the few models that are not on Vertex. |
| `DEV_USERS=1` | local only | Use the app as a test reader, without Google sign-in. Never set it in production. |
| `BQ_DISABLED=1` | local only | Turn off BigQuery. |
| `FIREBASE_API_KEY`, `FIREBASE_APP_ID`, `FIREBASE_AUTH_DOMAIN` | optional | Google sign-in (Firebase console → Project settings → Web app). |
| `STORE=cloud`, `GCS_BUCKET`, `FIRESTORE_DB` | production | Use Firestore and Cloud Storage instead of local disk. The bucket defaults to `<GCP_PROJECT>-living-book`. |

Each AI step's model can be changed without code with `<STEP>_MODEL`, for example `SCENE_MODEL=gemini-2.5-flash` (all steps and their defaults are in `apps/server/src/config.ts`). Use this if your project or key cannot reach one of the default models.

## 11. Project layout

```
living-textbook/
├── apps/
│   ├── web/              React app: scanner, AR, lesson player, story player, library, dashboard
│   └── server/           Cloud Run service (Hono)
│       └── src/
│           ├── index.ts        routes
│           ├── pipeline.ts     page → lesson
│           ├── verify.ts       checks numbers against the page
│           ├── live.ts         Gemini Live voice tutor proxy
│           ├── story/          story page → film
│           ├── search/         library search and page recognition
│           ├── library/        the book library and PDF ingestion
│           ├── devapi.ts       REST API for other apps
│           └── store.ts        local disk or Firestore + Cloud Storage
├── packages/
│   ├── scene/            the lesson (scene) format shared by server and app
│   └── sdk/              JavaScript SDK + script-tag embed (served at /sdk/)
├── eval/                 evaluation pages and scoring
├── docs/                 product brief, plans, research notes
├── booth/                print and video material from the original project
├── Dockerfile            one image for Cloud Run
└── pnpm-workspace.yaml
```

## 12. Tests

```bash
pnpm -r typecheck     # TypeScript, all packages
pnpm -r test          # 485 tests: scene 73, sdk 10, web 103, server 299
```

## 13. Deploy to Cloud Run

```bash
gcloud run deploy living-book --source . --region asia-south1 \
  --set-env-vars GCP_PROJECT=<your-project>,STORE=cloud \
  --memory 4Gi --cpu 2 --allow-unauthenticated
```

The Dockerfile builds the SDK, the web app and the server, and installs ffmpeg, poppler and Chromium for media work. Create a Firestore database named `living-book` and a bucket named `<your-project>-living-book` first, and give the Cloud Run service account access to Vertex AI, Firestore and the bucket.

## 14. Team and credits

**Team:** Vansh Singla and Amulya Singla

**Credits:** This project is built on **Living Textbook**, an open-source project (Apache License 2.0) originally created by Hardeep Singh and Ritul Dhadwal (Team Malwa) for the Google Cloud AI Builder Cup 2026: https://github.com/Hardeepsingh980/living-textbook

**Licence:** Apache License 2.0.

**Test pages:** We tested with NCERT textbook pages, which are not in this repository because NCERT books may not be republished. You can download them free from https://ncert.nic.in/textbook.php.
