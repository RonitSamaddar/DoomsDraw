# DoomsDraw

**One clue. Seven heroes. One fighter.**

DoomsDraw is a free, single-player strategy game where you build one custom fighter out of seven Marvel characters to defeat a villain. Take the strength of one, the speed of another and the mind of a third, until all seven traits are filled. Then watch your creation battle the villain, trait by trait.

The catch: every rating stays hidden until the battle, and all you know about the villain is one short clue. Winning comes down to reading that clue, knowing your heroes and choosing the right trait from each. A game is just seven quick picks, and it runs in any modern browser or from your phone's home screen, with no sign-up.

Inspired by the "build a Marvel character" filters on TikTok.

> **Disclaimer:** This is an unofficial fan game. It is not connected to, endorsed by or sponsored by Marvel. Marvel character names belong to their owners and are used here only to identify the characters. The game contains no Marvel artwork or logos. Ratings, clues and hints are personal opinions, not official figures.

**[Play DoomsDraw](https://doomsdraw.vercel.app)**

![Four phone screens: the home poster, choosing a trait from Adam Warlock, a battle against Hela, and a winning result with grade A](screenshots/game.jpg)

## How to play

1. Read the villain's clue.
2. Each round, pick 1 of 3 characters and choose the one trait your fighter takes from them.
3. Fill all 7 traits: Strength, Speed, Magic, Combat, Tech, Intelligence and Power. Every choice is final, and you get 1 reroll.
4. Watch the battle. Win at least 4 of the 7 traits to beat the villain.

Every character has a hidden rating from 0 to 100 in each trait. Luck decides which characters you are offered, never the fight: the same fighter always gets the same result against the same version of a villain. Every villain has two versions with different clues and weaknesses, so read the clue each time.

| Mode | What it is |
| --- | --- |
| Fight | One draft against a random villain |
| Gauntlet | Thirteen villains in a row. Upgrade your fighter between villains. One loss ends the run |
| Double trouble | Two villains at once, each guarding some of the traits |
| The Snap | Gather 14 heroes, lose seven, and build from the rest |
| Doom's bargain | Strong cards, and a price for each |
| Time loop | The same cards until you win, but Kang remembers |
| Villain's side | You are the villain, and seven heroes are coming |

Heroes who share history make each other stronger, so look for good pairs and fill your chemistry album. Missions earn stars and raise your rank. Every match ends with its own short comic.

## Put it on your phone

**iPhone:** open the game in Safari, tap Share, then Add to Home Screen.
**Android:** open it in Chrome, then choose Add to Home screen from the menu.

It opens full screen and works offline after the first visit.

## Good to know

- Progress is saved in your browser on that device. There are no accounts, ads or tracking.
- Clearing your browser data clears your progress. On iPhone, the Home Screen version keeps its own progress, separate from Safari.
- The game works by keyboard, follows your light or dark setting, and respects reduced motion.

## Run it yourself

You need [Node.js](https://nodejs.org) (built with version 24). Download or clone this repository, then in its folder:

```
npm run serve
```

Open http://localhost:4173. You don't need to install any packages just to play.

## For developers

**Spoiler warning:** `app/js/data.js` and `app/js/rules.js` hold every hidden rating and rule. Play a few games first.

The game is plain HTML, CSS and JavaScript, with no framework, build step or server code.

```
app/              the whole game; this is the only folder that gets published
  js/data.js      characters and villains
  js/rules.js     scoring and battles, with no screen or storage code
  js/engine.js    rounds, modes and turns
  js/modes.js     special modes and Fight twists
  js/missions.js  missions and ranks
  js/store.js     saved progress
  js/app.js       screens and input
  js/home.js      home screen and its tabs
  js/extra.js     screens for the special modes
  js/reader.js    the page-turning comic and the full result
  js/album.js     chemistry album and mission list
  js/dust.js      heroes turning to dust in The Snap
  js/art.js       card pictures
  js/fighter.js   colours, lights and stacks the fighter
  fighter/        one picture per part, shape and pose
  js/scene.js     live halftone villain scenes (WebGL)
  js/show.js      entrances, comic strikes and sound effects
  js/more.js      the finish, the result picture and the closer look at a card
  js/music.js     each villain's music
  js/drama.js     face-off, momentum, last trait and ink wipe
  js/live.js      dragging cards and climbing numbers
  js/journey.js   the comic-strip guide
  js/story.js     picks the lines and headline for each match's story
  js/strip.js     draws the story as a comic strip
  js/lines.js     every story line
  js/ambience.js  quiet background music for each villain
  js/effects.js   villain effects on screen: when and where they show
  js/scenes.js    what each villain does to the cards while you pick
  js/parts.js     moving picture parts, and wear on cards and traits
  js/brush.js     drawing tools the effects share
  cards/          one drawn picture per character
  sw.js           offline play
tools/            local server, balance simulator, screenshots
```

- **Balance:** `npm run sim` plays hundreds of thousands of battles with four kinds of simulated player, using the same rules code as the game.
- **Art:** everything is drawn by code. Each character has an original cartoon picture, and the fighter's shapes and colours come from the characters' names alone, so nothing gives away hidden ratings.

### Publishing

Any host for static files works: serve the `app` folder over https. On Vercel, import the repository and set **Root Directory** to `app` before deploying. No install or build command is needed.
