# Deploying My Movies Collection

The app is a static site on **Firebase Hosting**:

- Firebase project: `mymoviescollection-55974`
- Hosting site: `mymoviescollection-55974`, live at https://mymoviescollection-55974.web.app
- Config: `firebase.json` (serves the `build/` folder, all routes rewrite to `index.html`) and `.firebaserc`
  (default project)

Only Hosting is deployed from this repo. Authentication and Firestore are set up in the Firebase console.

There are two ways to deploy:

1. **Automatic (recommended):** every push to `master` runs `.github/workflows/prod_deply_firebase.yml`, which builds
   the app and deploys it to the live site. You can also start it by hand from the **Actions** tab (**Run workflow**).
2. **Manual:** `npm run deploy` from your machine.

---

## 1. Automatic deploy with GitHub Actions

### What the workflow does

1. Checks out the code and installs Node 26 and the dependencies (`npm ci`).
2. Writes a `.env` file from the repository secrets.
3. Builds the app (`npm run build`, output in `build/`).
4. Deploys `build/` to the live Firebase Hosting channel with
   [`FirebaseExtended/action-hosting-deploy`](https://github.com/FirebaseExtended/action-hosting-deploy), signed in as a
   **service account**.

### What you need: GitHub secrets

The job runs in the `PRODUCTION` environment. Add the secrets in **GitHub → repo → Settings → Environments →
PRODUCTION** (or as repository secrets under **Settings → Secrets and variables → Actions**).

| Secret | Value |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT_MYMOVIESCOLLECTION_55974` | The whole JSON key of the deploy service account (see below) |
| `REACT_APP_THE_MOVIE_DB_API_KEY` | TMDB API key |
| `REACT_APP_THE_MOVIE_DB_API_VERSION` | `https://api.themoviedb.org/3` |
| `REACT_APP_THE_MOVIE_DB_API_SEARCH` | `https://api.themoviedb.org/3/search` |
| `REACT_APP_THE_MOVIE_DB_API_IMAGE` | `https://image.tmdb.org/t/p/w500/` |
| `REACT_APP_FIREBASE_API_KEY` | Firebase web app config: `apiKey` |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `REACT_APP_FIREBASE_DATABASE_URL` | `databaseURL` |
| `REACT_APP_FIREBASE_PROJECT_ID` | `projectId` |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `REACT_APP_FIREBASE_API_ID` | `appId` (the secret keeps its old name, the workflow writes it as `REACT_APP_FIREBASE_APP_ID`) |
| `REACT_APP_FIREBASE_MEASUREMENT_ID` | `measurementId` |

The Firebase web config values are in **Firebase console → Project settings → General → Your apps**.
`FIREBASE_TOKEN` and `SASS_PATH` are no longer used and can be deleted.

### Create the deploy service account (one-time)

A service account is a non-personal Google account the workflow signs in with. Unlike a `firebase login:ci` token,
its key doesn't expire because nobody used it for a while.

**Option A: let the Firebase CLI do it (easiest)**

```bash
npx firebase login --reauth
npx firebase init hosting:github
```

When asked for the repository, enter it as `user/repository`: `Seid-Emin/MyMoviesCollection`. The CLI creates the
service account, gives it the right roles and saves the key as the GitHub repository secret
`FIREBASE_SERVICE_ACCOUNT_MYMOVIESCOLLECTION_55974`, which the workflow uses.

After that it asks about writing its own workflow files. Answer **No** to the build script and automatic deploy
questions, and delete any `.github/workflows/firebase-hosting-*.yml` file it still creates: this repo already has its
workflow.

If it stops with `HTTP Error: 404, Service account ... does not exist`, the account was just created and Google Cloud
hasn't made it visible yet. Wait a minute and run `npx firebase init hosting:github` again: it reuses the account.

**Option B: in the Google Cloud console**

1. Open [IAM & Admin → Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts?project=mymoviescollection-55974)
   for project `mymoviescollection-55974` and click **Create service account** (for example `github-deploy`).
2. Give it the roles **Firebase Hosting Admin** and **API Keys Viewer**.
3. Open the account → **Keys → Add key → Create new key → JSON**. A `.json` file downloads.
4. In GitHub, create the secret `FIREBASE_SERVICE_ACCOUNT_MYMOVIESCOLLECTION_55974` and paste the **whole** file content
   as the value.
5. Delete the downloaded file. Anyone with it can deploy to your site.

### Run it

Push to `master`, or go to **Actions → Build and Deploy to Firebase [PRODUCTION] → Run workflow**.

---

## 2. Manual deploy from your machine

You need:

- Node.js 26+ and the dependencies (`npm ci`). The Firebase CLI (`firebase-tools`) is a dev dependency, so no global
  install is needed.
- A `.env` file with the values above (copy `.env.example`).
- A Google account with access to the Firebase project.

```bash
npx firebase login --reauth   # only when not logged in, or the login expired
npm run deploy                # builds, then: firebase deploy --only hosting
```

To check a build without making it live, deploy it to a temporary preview channel instead:

```bash
npm run build
npx firebase hosting:channel:deploy preview --expires 7d
```

## Rolling back

**Firebase console → Hosting → Release history**: pick an earlier release and choose **Rollback**.

## Firebase console settings the app relies on

- **Authentication → Sign-in method:** Email/Password enabled.
- **Authentication → Settings → Authorized domains:** includes `mymoviescollection-55974.web.app` and
  `mymoviescollection-55974.firebaseapp.com` (and `localhost` for development).
- **Authentication → Templates → Password reset:** the email users get from "Forgot your password?".
- **Firestore:** user profiles in `users/{uid}`, collections in `users/{uid}/mediaCollections`.

---

## How it was deployed before

- **2020:** deployed by hand with `firebase deploy` from a local machine (commit "firebase deply").
- **April 2025:** a GitHub Actions workflow was added. After trying a few setups, the one that worked used Node 10,
  `firebase-tools@9.16.0` and a `FIREBASE_TOKEN` secret (a token from `firebase login:ci`). It deployed the
  site on 2025-04-26.
- **December 2026:** the project moved to Vite and the workflow to Node 26 and the current `firebase-tools`. The deploy
  then failed with `Assertion failed: resolving hosting target of a site with no site name or target name`. The cause
  was that the old `FIREBASE_TOKEN` login had expired (the local CLI login had expired too and returned
  `401 invalid authentication credentials`), so the CLI couldn't look up the hosting site. Token sign-in is also
  deprecated in `firebase-tools`, so the workflow now uses a service account, and `firebase.json` names the site
  explicitly. The Vite version was first deployed by hand with `npm run deploy` on 2026-12-07.
