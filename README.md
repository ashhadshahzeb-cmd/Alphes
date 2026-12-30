# ALPHES website, concept demo

A working concept for the ALPHES corporate website: homepage, product catalog, product pages, capability pages, a technology page, an About page and a design review form. All wording, images and data are new. Product names, range and values are samples. Every page is set to `noindex, nofollow`.

## Run it

Needs Node.js 22 or newer. Tests and image scripts also need Google Chrome.

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Develop | `npm run dev` |
| Build, then serve the real thing | `npm run build`, then `npm start` |
| Types and lint | `npm run typecheck` and `npm run lint` |
| Tests, on the production build | `npm run build`, then `npm test`. On a busy laptop use `npm test -- --workers=2` |
| Size the 3D images after rendering them | `npm run stills:size` |
| Screenshots at four widths, to `qa/screens` | `npm run shots` (site running) |
| Lighthouse, to `qa/lighthouse` | `npm run lighthouse` (site running) |

Settings are in [.env.example](.env.example). The defaults work without a `.env` file.

**OneDrive.** Move the project out of OneDrive before regular work. OneDrive locks build folders, and `next build` can then fail with `EPERM`. `npm run build` clears the old build first to avoid this. Always use it rather than `npx next build`, and stop any running server before you build.

**Vercel.** The project needs no special setup. The site uses its Vercel production address. Set `NEXT_PUBLIC_SITE_URL` once it has its own domain.

## Structure

| Folder | Holds |
| --- | --- |
| `app/` | Routes, metadata, `robots`, `sitemap`, the form endpoint |
| `components/` | Interface, grouped by page area |
| `lib/` | Product types and data, units, form schema, CRM adapters, 3D mode |
| `three/models/` | One file per 3D model, made of named parts |
| `three/stages/` | The three live scenes: plant, cooling unit sequence, product |
| `styles/tokens.css` | Design tokens |
| `public/stills/` | Images rendered from the same 3D models |
| `scripts/`, `tests/` | Image rendering, screenshots, Lighthouse, Playwright |

## Swap the parts

### Content, to a CMS

Pages only use the `ProductRepository` interface in `lib/cms/repository.ts`.

1. Write a class with `list`, `get` and `related` that maps CMS entries to the `Product` type in `lib/products.types.ts`.
2. Return it from `lib/cms/index.ts`.
3. Product pages are generated at build time. Add revalidation or a rebuild hook if editors need changes to appear sooner.

Set `isSampleData` to `false` only on a product whose values ALPHES has confirmed. This removes the "Sample data" tag. Wording is in `components/home/content.ts`, `components/technology/content.ts`, `lib/capabilities.ts` and `lib/nav.ts` (menu).

### Enquiries, to a CRM

Every adapter implements `LeadService` in `lib/crm/service.ts`. `LEAD_SERVICE` picks one.

- `mock` is the default. It sends nothing and stores nothing.
- `hubspot` is a stub. It makes no network calls and always reports that the service is unavailable. The steps to finish it are at the top of `lib/crm/hubspot.ts`.

Adapters must never log personal data. After connecting one, change the "This is a demo" message in `components/form/review-form.tsx`.

### 3D models, to CAD

1. Export a simplified GLB with one node per part. The page needs clean outer shapes, not internal detail.
2. In the matching file in `three/models/`, keep each part's `id`, `anchor` and `explode`. Replace `build()` with the mesh from the GLB node. `Model.tsx` needs a small loader for this.
3. Part ids must match `components[].id` in the product data. Labels depend on it.
4. Keep each scene under 150 draw calls. A test checks three of the scenes.
5. Render the stills again.

To render stills, start the site with the render page turned on:

```powershell
$env:RENDER_BENCH="1"; npm start
```

Then, in a second terminal:

```powershell
npm run stills
```

```powershell
npm run stills:size
```

The second command writes four widths of every image, so nothing is resized while a visitor waits. The widths must match `images` in `next.config.ts`.

Rebuild afterwards, because label positions are saved in `lib/stills.json`.

### Brand

Change colors, type and spacing in `styles/tokens.css` and fonts in `app/layout.tsx`. The fonts are Sofia Sans and Sofia Sans Extra Condensed, served from `app/fonts` under the SIL Open Font License. The condensed font is scaled up there with `size-adjust`, so it fits the layout. The name is plain text in `components/layout/header.tsx` and `shell.tsx`. The icon is `app/icon.svg` and the sharing image is `public/og.jpg`. 3D material colors are in `three/materials.ts`.

## How 3D is loaded

- The server sends the text and a still image. Live 3D replaces the still when it is ready.
- With a mouse, 3D loads after the page is idle. On touch screens it waits for the first touch or scroll.
- A view further down a page loads only when it is near the screen, and the homepage scenes are released again when far away.
- A pause button beside each scene stops all movement.
- Stills stay for reduced motion, no WebGL, software rendering, data saving and very small devices. They also return if the graphics context is lost.
- `?render=static` forces stills for the visit. `?render=3d` skips the device checks, but reduced motion and missing WebGL still win.

## Security

- Headers and the content security policy are in `next.config.ts`.
- The policy allows inline scripts. This is a deliberate trade: Next.js puts inline scripts in prerendered pages, and removing the exception means rendering every page per request with a nonce. Review this before launch.
- The form is validated in the browser and again on the server with one shared schema. It has a honeypot field and a rate limit.
- The rate limit lives in memory, per server instance. Use a shared store in production.
- No secret is used in browser code. Keep it so: never prefix a secret with `NEXT_PUBLIC_`.

## Before launch

1. Replace every sample value and placeholder.
2. Connect the CRM. Add a privacy notice and consent wording approved by ALPHES.
3. Move the rate limit to a shared store and review the script policy.
4. Test on real phones.
5. Set `SITE_INDEXABLE=true`. Until then, all pages stay out of search results.
