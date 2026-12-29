# Prem's Pasal

My portfolio, drawn as a Nepali market street. Roll up a shutter and play with a mini version of something I built.

Live at <https://mynameisprem-pj.vercel.app>.

## Run it

There is nothing to install or build. The scripts are JavaScript modules, so open the folder through a small server instead of double-clicking `index.html`:

```bash
npx serve .
```

## Deploy it

Import this repository in Vercel and press Deploy. `vercel.json` already tells Vercel that it is a plain website with no build step. Every push to `main` then updates the site.

## Where things are

```
index.html        The page: sky, sign, street and contact wall
css/style.css     All the styles, including the four times of day
js/main.js        The sky, the shutters, and opening and closing a shop
js/shops.js       The three lanes and their projects. Edit text and links here
js/toys.js        One mini version for each project
js/sound.js       Sound effects, made in code
assets/           The tab icon and the picture shown when the link is shared
vercel.json       Settings for Vercel
```

To add a project, copy an entry into a lane in `js/shops.js` and give it a function in `js/toys.js`. The counts update by themselves.
