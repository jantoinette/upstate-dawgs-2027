# Upstate Trip with the Dawgs

A trip planner for the group. You sign in on the title screen, where everyone's dog roams: pet your dog (or type your name) and enter your 4-digit pin, then WOOF. The title slides away and the dogs walk down to the green, the home page. Flowers along the bottom open each section, and the dogs walk with you from page to page.

- **Location:** vote on the where to go, compare places to stay, and the map
- **Dates:** a calendar of the trip window with weather. Tap the ranges that work, add your own, or mark days you can't make
- **Plan:** day cards with times, and a list of ideas (type, rough time, rough budget) you drag onto a day
- **Pack:** claim group gear, plus a personal packing list kept on your device
- **Money:** log expenses and see who owes whom
- **Scrapbook:** a shared board for photos, drawing and sticky notes
- **Profile:** pet a dog on the green and choose "who's a good dawg?". On your own profile you can rename yourself (or tap your name tag), change your breed, record your bark, leave a note, show or change your pin, and delete a second account made by mistake.

## Security, plainly
- The trip password is checked by the Apps Script, so the data can't be read or changed without it, even by someone who finds the script URL in the page code.
- The page itself (design and code) is public, and so is the GitHub repo on a free account.
- Scrapbook photos are stored in your Drive as "anyone with the link can view" so the board can show them. Someone needs a photo's exact link to see it.
- The 4-digit pins stop friends from signing in as each other. The trip stores only a scrambled version; each device keeps its own copy so your profile can show it. They are a friendly lock, not real security.

## Design hooks
- **Fonts and colours:** the top of `assets/style.css` (`--display`, `--body`, `--teal`, `--sage`, `--moss`, `--ink` and friends).
- **Dogs:** SVGs in `assets/dogs/`; `BREEDS` in `app.js` lists each breed's files and sizes. Each breed has a standing drawing and a paw-up drawing (hover and jumps), plus an optional bark drawing. Every dog stands in a shared 232 × 212 box (`DOG_W`, `DOG_H`). `w`/`h` are the frame size; `hx`/`hy` place the paw-up frame so the heads line up. Replace a file with one the same size and nothing else changes.
- **Content:** areas, weekends, places to stay, starting ideas and packing list are near the top of `assets/app.js`.
- **Flowers and grass** are drawn in code (`flowerSvg` and `grassSvg` in `assets/app.js`).

## Good to know

- **Barks** are each person's own recording (up to 2 seconds), made from their profile. Recording needs the hosted https page and microphone permission. A dog without a recording just hops. Clips are tiny and saved with the trip data; one recorded on Android may not play on an older iPhone.

- **Signing in:** a new device asks for the trip password first, then the name and pin. Everyone picks a pin when they join. The same name and pin work on any device. A device that remembers you shows just your name and WOOF. Renaming keeps your account, so your new name signs you in. A name one or two letters off someone in the pack gets a "Did you mean…?" first.
- **Scrapbook photos** are resized and saved to the Drive folder, shared as "anyone with the link can view" so the board can show them. Some work Google accounts block that kind of sharing, so a personal Gmail is the safe bet. Without shared storage, photos are saved small in that one browser.
- **Previews:** the file preview in chat can't save anything between reloads. Open the file in a browser or host it to try it for real.
- **Backups:** the trip lives in `upstate-trip-state.json` in your Drive, and Drive keeps version history.
- **Coming back:** everyone always starts on the home page after WOOF.
- **Everyone who joins counts as coming**, so cost splits and per-person stay prices use the whole crew.
- **Reduced motion:** with it turned on in system settings, dogs stop roaming and walking, and pages switch without sliding.

## Dates and weather
The dates section is a calendar of the trip window (Mon Feb 15 to Sun Mar 21). Each option is a bar. Tap every range that works for you; your dog (or a copy of it) stands on each one. Switch to "can't make it" to mark single days. Tap an arrival day and a leaving day to add your own range.
Weather comes from Open-Meteo (free for non-commercial use, no key). Until a day is within the 16-day forecast it shows the typical high for that date over the last five winters; after that the forecast replaces it, in bold. Pick the area with "Weather in" (defaults to the locked or leading area). Results are cached in the browser: 30 days for typical weather, 3 hours for forecasts.
