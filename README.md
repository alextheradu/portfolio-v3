# portfolio

my site, built with Astro. there's a little React for the sidebar and text reveals.

## quick start

```sh
npm install
npm run dev
```

then open [localhost:4321](http://localhost:4321)

if you wanna check the production build locally, run both of these.

```sh
npm run build
npm run preview
```

## Docker

if you're deploying with Dokploy, set the port to `3000`. that's what the Dockerfile uses.

## changing the content

don't unless you're alex

- projects go in `src/data/projects.json`, screenshots go in `public/projects/`
- atcs class projects go in `src/data/atcs.json` and show up on `/atcs`. each one is `{ "title", "summary", "when"?, "tags"?, "links"? }`, newest first
- timeline, gear, and photos are in `src/data/profile.json`
- goals are in `src/data/goals.json`
- the intro and skills are in `src/pages/index.astro`

run `npm run build` before you push
