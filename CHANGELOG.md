# Changelog

## 0.1.3

- Updated Firebase to 13 and Vite to the latest patch.
- Fixed all npm audit vulnerabilities (0 left), including in Firebase's and the Firebase CLI's dependencies.

## 0.1.2

- Fixed the GitHub deploy: it now signs in with a Firebase service account instead of the expired token.
- Deploys can also be started by hand from the GitHub Actions tab.
- Rewrote the README for the current app.
- Added deploy.md with what you need to deploy and how it was deployed before.
- Added .env.example with the required environment variables.
- Stopped tracking personal IDE settings and the local Firebase deploy cache.

## 0.1.1

- Moved the project from Create React App to Vite.
- Updated all dependencies to their latest versions (React 19, React Router 7, Redux 5, Firebase 12).
- Replaced axios with native fetch (the latest axios release is flagged as malware).
- Replaced the similar-titles carousel with a React 19 compatible one.
- Removed unused dependencies and leftover duplicate files.
- Fixed the Firebase app ID not being picked up from the environment.
- Updated the deploy workflow to Node 26.
- Sign up no longer rejects valid passwords and non-Latin names.
- Sign in and sign up show friendly error messages and inline field validation.
- Added password reset.
- Fixed log out not working; it now takes you to Movie > Now Playing.
- Fixed the movie list not loading (showing only "S") for some page URLs.
- Fixed broken page links (e.g. "page=page=1") and direct page links always opening page 1.
- Replaced the empty "Latest" categories with "Newest" (newest releases first) for Movie and TV.
- Pagination no longer offers pages beyond the 500 TMDB allows.
- Added empty, no-results and connection-error states to the movie list.
