# Public Assets

Static files in this repository are published at **https://public-assets.shrepy.com/**. A file's path in the repository becomes part of its public URL.

## Structure

```text
images/
├── components/
├── misc/
└── themes/
components/
└── themes/
css/
js/
fonts/
catalog/
├── index.html
├── catalog.css
└── catalog.js
scripts/
└── build-index.mjs
```

- `images/` — images and icons
- `images/components/` — images used by specific components
- `images/misc/` — miscellaneous images that do not fit another group
- `images/themes/` — theme artwork and images
- `components/` — reusable component assets
- `components/themes/` — theme assets for components
- `css/` — stylesheets
- `js/` — JavaScript files
- `fonts/` — web fonts
- `catalog/` and `scripts/` — source files used to generate the asset catalog site

## Public URLs

Append a file's path to the domain to get its URL:

| File path | Public URL |
| --- | --- |
| `images/logo.svg` | `https://public-assets.shrepy.com/images/logo.svg` |
| `images/components/card.png` | `https://public-assets.shrepy.com/images/components/card.png` |
| `images/misc/banner.png` | `https://public-assets.shrepy.com/images/misc/banner.png` |
| `images/themes/dark-bg.png` | `https://public-assets.shrepy.com/images/themes/dark-bg.png` |
| `css/site.css` | `https://public-assets.shrepy.com/css/site.css` |
| `js/site.js` | `https://public-assets.shrepy.com/js/site.js` |
| `fonts/brand.woff2` | `https://public-assets.shrepy.com/fonts/brand.woff2` |

Use lowercase names with hyphens instead of spaces, such as `team-photo.jpg`. Keep published filenames stable because changing or removing a file can break links that use it.

## Asset catalog

The GitHub Actions workflow builds and deploys a searchable asset catalog to the root page. Image files include small previews, and every file has its public URL available to open or copy. The deployment also publishes a compact `routes.json` list of asset paths, types, preview support, and URLs. The catalog refreshes on pushes to `main` and can also be run manually from the Actions tab.
