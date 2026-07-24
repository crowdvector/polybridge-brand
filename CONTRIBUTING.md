# Contributing

Corrections and improvements are welcome through pull requests.

## Before Opening A Pull Request

- Create a focused branch.
- Keep the change limited in scope.
- Run `npm ci`.
- Run `npm run build`.
- Run `npm run check`.
- Include a short explanation.
- Include before-and-after images when visual assets change.
- Identify the source and licence of any new asset.

## Generated Files

- `tokens/brand.css` is generated from `tokens/brand.tokens.json`.
- PNG logo exports are generated from the SVG.
- `npm run build` refreshes generated files.

## Not Accepted

- Secrets
- Personal data
- Environment files
- Unlicensed third-party assets
- Font binaries
- Unrelated product code
- Generated files changed without their source
