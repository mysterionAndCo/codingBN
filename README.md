# Pokédex Field Guide

A small React Pokédex app made for the CodingBN React assignment. You can search and filter Pokémon, look at stats and type matchups, compare two Pokémon, build a team of six, and play a silhouette quiz.

## Live URL

https://coding-bn-pokedex.vercel.app

## Run it locally

```bash
npm install
npm run dev
```

Then open the link Vite gives you, usually http://localhost:5173.

To make a production build:

```bash
npm run build
npm run preview
```

## Routes

| Route | What it does |
| --- | --- |
| `/` | Field guide, search filter sort and add Pokémon to your team |
| `/pokemon/:id` | Detail page with stats matchups evolution and training facts |
| `/team` | Team builder and team summary (saves to localStorage) |
| `/compare` | Compare two Pokémon side by side |
| `/quiz` | Who's that Pokémon quiz, 8 rounds |
| anything else | not found page |

## Where the data comes from

Live data is from [PokéAPI](https://pokeapi.co/). It loads the National Dex from 1 to 1025 and skips the alternate forms. If PokéAPI fails or takes too long the app falls back to the 25 Pokémon classroom sample that is bundled in `src/data/classroomPokemon.json`, and there is a button to switch between live data and the sample.

Sprites come from the PokéAPI sprite repo. The type chart is written out by hand in `src/lib/typeChart.js` using the standard 18 type chart. The classroom sample data and sprites are the ones given to us in the assignment.

The team is saved under `pokedex.team.v1` and the quiz best score under `pokedex.quiz.best` in localStorage.

## Notes

Built with Vite React and React Router. I used the BrowserRouter so I added `vercel.json` with a rewrite rule, otherwise refreshing a page like `/pokemon/25` gives a 404 on Vercel.

Pokémon is a trademark of Nintendo Creatures and GAME FREAK. Artwork and data are from PokéAPI.
