# StockWatch

StockWatch is a web app for INST377 where users can look up 14-day stock price charts and save a watchlist with target prices. It uses Node.js for the server, Supabase for the database, Alpha Vantage for stock prices, and Chart.js + SweetAlert2 for the pages.

## Target Browsers

**Computers:** Chrome, Edge, Firefox, Safari
**Phones:** Safari (iPhone) and Chrome (Android)

## Developer Manual

Full copy: [docs/developer-manual.md](./docs/developer-manual.md)

### 1. How to Install

1. Download the repo and open the folder:
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd <YOUR_PROJECT_FOLDER>
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Make a `.env` file in the main folder (never upload this to GitHub):
   ```env
   SUPABASE_URL=https://<your-project-ref>.supabase.co
   SUPABASE_KEY=<your-supabase-key>
   ALPHAVANTAGE_KEY=<your-alpha-vantage-key>
   ```
4. Create a `watchlist` table in Supabase with `id`, `ticker`, `target_price`, and `created_at`.

### 2. How to Run the Server

**On your computer:** Run `node server.js` (or `npm start`), then open `http://localhost:3000`.
**On Vercel:** Link your GitHub repo, add the 3 `.env` values in Vercel's Environment Variables settings, and deploy.

### 3. How to Test

There are no automatic tests yet. Check these by hand:
<<<<<<< HEAD
=======

>>>>>>> 89fc462e5353ab2b7c2160e4a3e791f95b9c6493
1. Open Home, Dashboard, and About and check for no red errors in DevTools Console.
2. Search `AAPL` to make sure the chart loads.
3. Add a stock, refresh the page to confirm it stays saved, then delete it.

### 4. API Routes

| Method | Route | What It Does |
| `GET` | `/` | Shows `home.html` |
| `GET` | `/api/watchlist` | Gets saved stocks from Supabase |
| `POST` | `/api/watchlist` | Saves a new stock and target price to Supabase |
| `DELETE` | `/api/watchlist/:id` | Removes a stock from Supabase |
| `GET` | `/api/stock` | Gets 14 days of stock prices from Alpha Vantage |

### 5. Known Bugs & Future Ideas

**Known bugs:**
<<<<<<< HEAD
=======

>>>>>>> 89fc462e5353ab2b7c2160e4a3e791f95b9c6493
- Saving lots of stocks can hit Alpha Vantage's free rate limit and show `N/A`.
- Error checks on the watchlist load can be stricter, and row click handlers should be cleaned up.
- No automated tests yet.

**Future ideas:**
<<<<<<< HEAD
- Cache stock responses on the server so fewer API calls are made.
- Add a way to edit a target price without deleting the stock.
- Block duplicate tickers and add automated tests.
=======

- Cache stock responses on the server so fewer API calls are made.
- Add a way to edit a target price without deleting the stock.
- Block duplicate tickers and add automated tests.
>>>>>>> 89fc462e5353ab2b7c2160e4a3e791f95b9c6493
