# API keys: what you need and how to get them fast

Everything in Living Textbook runs without keys **except the AI** (making a lesson, the voice tutor, quizzes, story films). Without a key the server answers: `Authentication is not set up. Please provide either a project and location, or an API key`.

You need **one** of the two options below. Option 1 is the fastest (about 2 minutes).

| # | What | Needed? | Where to get it | Time | Cost |
| --- | --- | --- | --- | --- | --- |
| 1 | **Gemini API key** | **Yes** (fastest) | https://aistudio.google.com/apikey | 2 min | Free tier available |
| 2 | **Google Cloud project + Vertex AI** | Instead of 1 (all features) | https://console.cloud.google.com/projectcreate | 10 min | Pay as you go; new accounts get free credit: https://cloud.google.com/free |
| 3 | Google Cloud CLI (`gcloud`) | Only with option 2 | https://cloud.google.com/sdk/docs/install | 5 min | Free |
| 4 | Firebase web app config (Google sign-in) | Optional | https://console.firebase.google.com | 5 min | Free |
| 5 | Firestore + Cloud Storage | Only for Cloud Run deploy | https://console.cloud.google.com/firestore and https://console.cloud.google.com/storage | 5 min | Free tier available |

---

## Option 1: Gemini API key (fastest)

1. Open https://aistudio.google.com/apikey and sign in with a Google account.
2. Click **Create API key** and copy it.
3. In the project, copy the template:
   ```powershell
   Copy-Item apps/server/.env.example apps/server/.env.local
   ```
4. Edit `apps/server/.env.local`:
   ```
   GCP_PROJECT=
   GEMINI_API_KEY=paste-your-key-here
   DEV_USERS=1
   BQ_DISABLED=1
   PORT=8080
   ```
   Leave `GCP_PROJECT` empty: then every AI call goes through this key.
5. Start the server (from `apps/server`):
   ```powershell
   pnpm exec tsx src/index.ts
   ```
6. Open http://localhost:8080/scan?sim=0.3 (simulated camera) and make a lesson.

**If a model is not found** (error like `models/gemini-... is not found`), your key may not have that model yet. Set the step to a model your key lists at https://ai.google.dev/gemini-api/docs/models, in `.env.local`, for example:
```
QUICK_MODEL=gemini-2.5-flash-lite
SCENE_MODEL=gemini-2.5-flash-lite
SCENE_RICH_MODEL=gemini-2.5-flash
EXTRACT_MODEL=gemini-2.5-flash
VERIFY_MODEL=gemini-2.5-flash
QUIZ_MODEL=gemini-2.5-flash
ASK_MODEL=gemini-2.5-flash
```
All step names and defaults are in `apps/server/src/config.ts` (`<STEP>_MODEL`).

## Option 2: Google Cloud project with Vertex AI (all features)

1. Create a project: https://console.cloud.google.com/projectcreate (note the **Project ID**).
2. Turn on billing for it: https://console.cloud.google.com/billing
3. Enable the Vertex AI API: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com and click **Enable**.
4. Install the Google Cloud CLI: https://cloud.google.com/sdk/docs/install
5. Sign in (opens a browser):
   ```powershell
   gcloud auth application-default login
   ```
6. In `apps/server/.env.local`:
   ```
   GCP_PROJECT=your-project-id
   GEMINI_API_KEY=            # optional: also used for the few models not on Vertex
   DEV_USERS=1
   BQ_DISABLED=1
   PORT=8080
   ```
7. Start the server as in option 1.

## Optional: Google sign-in (Firebase)

Without this, `DEV_USERS=1` lets you use the app as a test reader, which is fine for a demo.

1. Open https://console.firebase.google.com and add your Google Cloud project.
2. **Authentication → Sign-in method → Google → Enable.**
3. **Project settings → Your apps → Add web app**, then copy `apiKey` and `appId` into `.env.local`:
   ```
   FIREBASE_API_KEY=...
   FIREBASE_APP_ID=...
   ```

## Optional: deploy to Cloud Run (public link)

Needs option 2. Create a Firestore database named `living-book` (https://console.cloud.google.com/firestore) and a bucket named `<project-id>-living-book` (https://console.cloud.google.com/storage), then from the `living-textbook` folder:
```powershell
gcloud run deploy living-book --source . --region asia-south1 --set-env-vars GCP_PROJECT=<project-id>,STORE=cloud --memory 4Gi --cpu 2 --allow-unauthenticated
```

## Security

- Never commit `apps/server/.env.local` (git already ignores it).
- Never put a real key in the README, a screenshot or the submission form.
- `DEV_USERS=1` is for local use only; do not set it on a public deployment.
