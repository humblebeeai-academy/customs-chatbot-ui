# Performance (UI-35)

Measured 4 Dec 2026 on production builds served with gzip, Lighthouse mobile preset (simulated 4G, 4x CPU), three runs each.

## Sign-in page (first screen for new users)

|                   | Before            | After             |
| ----------------- | ----------------- | ----------------- |
| Performance score | 92 / 93 / 94      | 97 / 96 / 97      |
| LCP               | 2.9 / 2.8 / 2.9 s | 2.4 / 2.6 / 2.3 s |
| FCP               | 2.1 to 2.4 s      | 1.8 s             |
| JS transferred    | 193.6 KB          | 156.7 KB          |

Desktop after: score 100, LCP 0.5 s. Accessibility 100.

Changes: app layout loaded lazily, tooltip provider moved out of the entry chunk, sign-in kept in the entry chunk, `/me` prefetched before the first render.

## Chat route (signed in, first load)

JS gzip transferred before the chat screen renders, measured in Chromium (CDP, cache off), mock worker excluded:

|                       | Before   | After                    |
| --------------------- | -------- | ------------------------ |
| Chat route first load | 205.9 KB | 197.3 KB (budget 200 KB) |

Change: the sidebar row menu (rename, delete) is its own chunk (about 8 KB), loaded after the conversation list renders.

What is left in the entry chunk (largest first): react-dom, react-router, TanStack Query, i18next, sonner. Next lever if the budget gets tight: load the toaster on first toast.
