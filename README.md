# POWER · Specialty Coffee

Next.js App Router with TypeScript, React Three Fiber, Three.js, GSAP and ScrollTrigger. Use Node.js 22 or 24.

- Install from the lockfile with `npm ci`.
- Run `npm run dev` for local editing.
- Run `npm run build` to export the site to `out/`, then `npm start` for a local production preview. Serve the export at the domain root.

## Content and launch

Edit `app/content.ts` with the shop's menu, address, map URL, hours and email. Check ingredients, prices and the reward rule in `app/page.tsx` before switching sample to false. The interior and product images are generated brand concepts. Replace with approved photography before a factual launch. The loyalty card is a visual demonstration with no user accounts or tracking.

## Motion

The opening WebP packshot transitions to a procedural cup as the visitor scrolls. Stage.tsx controls the camera, product, steam, beans and two-sided club card. Models and GLSL are in models.ts. The browser uses native scrolling. Save Data, low-memory devices, reduced motion and missing WebGL2 fall back to the stills and CSS card. Test both sides of the card, menu categories and item details, mobile navigation, the pause control and reduced motion before launch.
