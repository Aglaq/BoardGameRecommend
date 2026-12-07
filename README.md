# Board Game Recommend

A web app for finding board games. Browse the hottest games on BoardGameGeek (BGG), search by name, filter by play time, difficulty and number of players, open a game's details page, and save games to a list of favourites. An AI recommendation feature, which suggests a new game based on your favourites, is in progress.

## Features

- **Hot games** on the home page, taken from BGG.
- **Search by name.** Matches come from BGG and are ranked using the rankings stored in the database.
- **Advanced filters** with sliders: play time, difficulty and number of players. These are looked up in your own MongoDB.
- **Game details page** with image, description, players, play time, minimum age and difficulty, plus links to the BGG marketplace and an Amazon search.
- **Random game** button in the sidebar.
- **Accounts:** register, log in and log out.
- **Favourites:** add or remove a game on its page, and see all favourites on the account page.
- **Light and dark theme.** The page follows your system setting.

Planned: a recommendation endpoint that uses text embeddings of the games, and a theme toggle button.

## Tech stack

| Part | Tools |
|---|---|
| Client | React 19, Vite, React Router, Axios, MUI (sliders), jose |
| Server | Node.js, Express 5, Mongoose, JSON Web Tokens, argon2 |
| Database | MongoDB |
| External | BGG XML API 2, Google Gemini embeddings (`gemini-embedding-001`) |

## Project structure

```
boardGameRecommend/
├── client/                 React app (Vite)
│   └── src/
│       ├── components/     Navbar, Sidebar, GamesGrid, Item, FilterPanel, FavouriteButton
│       ├── subpages/       Games, Game, Login, Register, Account
│       ├── context/        AuthContext (login state and favourites)
│       ├── config.js       API address
│       └── index.css       Styles and the two themes
└── server/
    ├── index.js            Express app
    ├── routes/             users, games, favourites
    ├── controllers/        request handlers
    ├── models/             Mongoose models (games, users, favourites)
    └── scripts/            one-time data scripts
```

## Getting started

### Requirements

- Node.js
- A MongoDB database (local or Atlas)
- A BGG API token
- A Google Gemini API key (only needed for the embedding script)

### 1. Server

```bash
cd server
npm install
```

Create `server/.env`:

```
MONGO=your MongoDB connection string
API_KEY=your BGG API token
JWT_SECRET=a long random secret
GEMINI_API_KEY=your Gemini API key
```

Start it:

```bash
node index.js
```

The server listens on port **3040** by default.

### 2. Client

```bash
cd client
npm install
npm run dev
```

Vite prints the address of the app (usually http://localhost:5173). The client expects the API at `http://localhost:3040`. To change that, edit `client/src/config.js`.

## Filling the database

The database starts empty. Run these scripts once, in this order, from the `server` folder:

| Step | Command | What it does |
|---|---|---|
| 1 | `node scripts/import_csv.js` | Imports titles, years and ranks from `boardgames_ranks.csv` (BGG's ranking export). Expansions are skipped. |
| 2 | `node scripts/backfill.js` | Fetches players, play time, age, difficulty, categories, description and images from BGG, 20 games at a time. This is slow on purpose, to stay within BGG's rate limits. |
| 3 | `node scripts/embedAll.js` | Creates an embedding for each ranked game and saves it with the text it was built from. |

Notes on the embedding script:

- It processes the best-ranked games first and skips games that already have an embedding, so it is safe to stop and run again.
- `LIMIT` at the top of the file sets how many games it handles per run.
- The Gemini free tier has request limits. The script pauses between batches. If you see a quota error, wait and run it again.
- Every game must use the same model and vector size (`gemini-embedding-001`, 768 numbers), or the vectors can't be compared.

## API

The client sends the login token in the `Authorization` header, without a `Bearer` prefix.

### Users

| Method | Path | Description |
|---|---|---|
| POST | `/users/register` | Create an account |
| POST | `/users/login` | Log in, returns a token |
| POST | `/users/verify_token` | Check that a token is valid |

### Games

| Method | Path | Description |
|---|---|---|
| GET | `/games/hot` | Hot games from BGG |
| GET | `/games/name?query=catan` | Search by name |
| POST | `/games/search` | Filter by `playTimeLow`, `playTimeHigh`, `complexityLow`, `complexityHigh`, `numberOfPlayers` |
| GET | `/games/random` | A random game |
| GET | `/games/:id` | Details of one game (BGG id) |

### Favourites (login required)

| Method | Path | Description |
|---|---|---|
| GET | `/favourites` | Full favourite games |
| GET | `/favourites/ids` | Only the ids of the favourites |
| POST | `/favourites/:id` | Add a game |
| DELETE | `/favourites/:id` | Remove a game |

## Data and theming

- **Games** are stored with a BGG id, title, year, rank, categories, description, `text` (the text used for the embedding) and `embedding` (a vector of 768 numbers).
- **Favourites** are a separate collection of user id and game id pairs. The pair is unique, so a game can't be added twice by the same user.
- **Themes** are defined in `client/src/index.css`. By default the page follows the system setting. To force one theme, set `data-theme="light"` or `data-theme="dark"` on the `<html>` element. Dark and light versions of the logos are chosen automatically.

## Status

This is a work in progress. Next steps:

- Recommendation endpoint: average the embeddings of up to 5 favourite games and return the most similar game.
- Recommendation page in the client.
- Theme toggle button.

## Credits

Game data comes from [BoardGameGeek](https://boardgamegeek.com). This project is not affiliated with BoardGameGeek.
