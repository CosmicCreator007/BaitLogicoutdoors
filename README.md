# BaitLogic Outdoors

A responsive field-guide redesign of [bait-logic.com](https://bait-logic.com/), built with Vite, React, TypeScript, and Tailwind. Run `pnpm install`, then `pnpm dev` for local work or `pnpm verify` for type checking and a production build.

## Live-site research and design decisions

The audit covered the [homepage](https://bait-logic.com/), its linked tools, the public client script and read-only weather and water responses, and the external reporting and data sources. Both `www` and apex returned the same homepage. The root `robots.txt` and `sitemap.xml` returned 404.

| Finding | Redesign |
| --- | --- |
| BaitLogic is a conservation and fishing utility, not a tackle store. The existing homepage packs most of the tools into one document and includes a large image with clickable overlays. | Keep the brand mark and “Beyond the Bite” positioning, but surface six tools through semantic navigation, real text, and direct links. Put maps and conservation reporting first. |
| Weather observations and water readings are separate measurements, with missing parameters and different update times. | Display timestamps and attribution, use dashes instead of fabricated values, and distinguish gauge height from water depth. |
| The old flow separates private notes, public community posts, and official reporting. | Keep drafts browser-local, make the agency handoff explicit, and link public posting to the existing community. |
| Established coverage centers on Illinois and Missouri. | Start in Highland, Illinois; offer existing area shortcuts and opt-in GPS and map loading. Identify where agency routing is limited and direct users to the appropriate official sources. |

## Sources and storage

- Weather: [National Weather Service API](https://www.weather.gov/documentation/services-web-api). Air temperature, wind, and pressure come from station observations, not predictions.
- Water: [USGS Water Data APIs](https://api.waterdata.usgs.gov/). The redesign uses the latest-continuous endpoint for the two existing monitoring stations. Readings can be provisional.
- Maps: [OpenStreetMap](https://www.openstreetmap.org/). Loading the interactive map is opt-in; the selected coordinates are shared with the map provider when loaded.
- Reporting and events: agency links route users to Illinois EPA, Illinois DNR, Missouri DNR, and Missouri MDC. The redesign never submits a concern or registers someone for an event.
- Journal, selected location, and concern drafts: local browser storage only. The catch journal reads the existing `bl-catches` key on the same origin; use JSON export/import when moving between the live site and a preview.

## Before a production cutover

This repo does not contain the existing site's backend. Keep the legacy site available for public accounts, profiles, photos, and chat, and set `VITE_COMMUNITY_URL` to its full community URL before replacing the apex site. The default points to the current live site from previews. The redesigned app does not recreate the legacy PWA/offline installation, verified depth tools, or background location following. Confirm those migration requirements, redirects, and indexing rules before publishing to the live domain.
