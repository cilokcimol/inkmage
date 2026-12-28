# InkMage

Open `dist/index.html` directly in a recent browser. The page includes all artwork, scripts, fonts and sample profiles. It has no account system, wallet connection, signing step or transaction flow. An internet connection is required for public Ink queries.

## Try the character gallery

Choose Characters or tap the name below the portrait. On a phone you can also swipe the illustration. On desktop you can use the left and right arrows. Choose a guardian and select Try a sample wallet to see a matching result. Summon another advances to the next sample. Arena compares four stats and uses total power to decide tied rounds. The characters and scores are fictional game elements.

## Development

Use Node.js 22.18 or newer and pnpm. Run `pnpm install --frozen-lockfile`, then `pnpm test` and `pnpm build`. The output directory is `dist`. There are no credentials, secrets or environment variables. Live at https://inkmage.vercel.app.

## Artwork

The twelve portraits use original vector drawings. The face, clothing, ornaments, animal features, masks and hair use layers in `src/atelier.mjs`, `src/faces.mjs`, `src/mages.mjs` and `src/legends.mjs`. The illustrations are not rigged 3D models. GSAP animates entrances, the gallery and duels. CSS handles blinking, wind and idle motion. Three.js projects the spellbook, crystals and other relics onto Canvas. Pointer movement changes perspective. Motion can be reduced with the device preference. The optional sound is a short synthesized glass sound.

All art is constructed in code without an image or video generation service. The build includes notices for GSAP, Three.js, DM Sans, Cinzel and Cormorant Garamond.

## Public data and scoring

A live lookup checks chain 57073, reads the public nonce at a selected block and at three earlier heights, then determines one of six classes using activity thresholds. Block intervals are not exact calendar intervals. The nonce usually tracks outgoing transactions. Other account operations can affect it too. Contract wallets with separate counters are unsupported. The app does not estimate wealth or verify ownership.

An address determines which of the two guardians represents its class, the constellation and a small stat variation. The Grimoire explains scoring. Each of the twelve public samples comes from block 64959326 on Ink. Their order matches the cast in `src/cast.mjs`. Tests enforce that mapping.

Live queries transmit the supplied address to Ink RPC providers. Up to 50 successful live results are stored in the local browser. Clear them from Leaderboard. The sample ranking is separate. Share on X prepares a draft without including the address. Exported PNG cards show a shortened address and the block used.

## Optional collection integration

The Wizarts badge is disabled. Once an official ERC721 contract on Ink is verified, the address can be configured in `src/collection.mjs` before building. The check reads balanceOf at the same block. A different token standard needs its own reader.
