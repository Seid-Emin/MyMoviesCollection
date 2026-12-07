# My Movies Collection

Browse movies and TV series and keep your own collection of what you're watching, have finished and plan to watch.

**Live:** https://mymoviescollection-55974.web.app

Movie and TV data comes from [The Movie Database (TMDB)](https://www.themoviedb.org/), a community-built movie and TV
database. Accounts use Firebase Authentication, and each user's collection is stored in Cloud Firestore.

## Features

- Browse movies and TV series by category: Newest, Now Playing / Airing Today, Popular, Top Rated, Upcoming / On The Air.
- Search across movies and TV series.
- Details for each title: rating, genres, overview, trailers and similar titles.
- Sign up, sign in, and password reset by email.
- Signed-in users can add titles to their collection, set a watch status (watching, completed, on hold, dropped, plan to
  watch), rate them, and filter the collection by status and type.
- Grid and list views for the collection.

### Who can do what

1. Everyone can browse every page and search.
2. Signed-out users see an empty collection.
3. Only signed-in users can add, update and remove titles in their collection, set the status and rate them.
4. Every user has their own collection.

## Tech stack

- [React 19](https://react.dev/) with [Vite](https://vite.dev/)
- [Redux](https://redux.js.org/) with redux-thunk for state, [React Router 7](https://reactrouter.com/) for routing
- [Firebase](https://firebase.google.com/): Authentication, Cloud Firestore and Hosting
  (via react-redux-firebase and redux-firestore)
- [Materialize CSS](https://materializecss.github.io/materialize/) (from a CDN) and plain CSS
- react-transition-group for the modal and side menu animations, react-paginate for paging

## Getting started

Requires **Node.js 26** or newer.

```bash
npm ci
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:3000
```

`.env` needs your TMDB API key and the Firebase web app config. See `.env.example` for the full list.
Only variables starting with `REACT_APP_` (or `VITE_`) are included in the app, so other values in `.env` are never
bundled.

## Scripts

| Command           | What it does                                                    |
|-------------------|-----------------------------------------------------------------|
| `npm run dev`     | Start the dev server with hot reload (`npm start` does the same) |
| `npm run build`   | Production build into `build/`                                  |
| `npm run preview` | Serve the production build locally                              |
| `npm run deploy`  | Build and deploy to Firebase Hosting (see [deploy.md](deploy.md)) |

## Project structure

```
index.html              App entry HTML (Vite)
vite.config.js          Vite config: env prefix, build output folder
src/
  main.jsx              Store, Firebase and React setup
  App.jsx               Layout and router
  components/
    auth/               Sign in, sign up, password reset, validation and error messages
    layouts/            Navbar, categories, cards, collections, content routes
    UI/                 Modal, carousel, inputs, selects, spinner, search
    helpers/            Router helper, URL helper, filters
  store/                Redux actions and reducers
  configs/              Firebase, TMDB and fetch setup
```

## Deployment

The site is hosted on Firebase Hosting. Every push to `master` builds and deploys it with GitHub Actions.
See [deploy.md](deploy.md) for what you need and how to deploy manually.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

---

This product uses the TMDB API but is not endorsed or certified by TMDB.
