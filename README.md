# PolyBridge Brand

This repository contains PolyBridge logos, colour tokens, typography references and generated assets.

Website: https://polybridge.ai/

## Contents

- [Reference](REFERENCE.md)
- [Machine-readable index](brand.manifest.json)
- [Repository map](AGENTS.md)
- [Logo asset notes](assets/logo/README.md)
- [SVG logo mark](assets/logo/svg/polybridge-mark.svg)
- PNG logo exports: [256px](assets/logo/png/polybridge-mark-256.png), [512px](assets/logo/png/polybridge-mark-512.png), [1024px](assets/logo/png/polybridge-mark-1024.png)
- [Design tokens](tokens/brand.tokens.json)
- [CSS variables](tokens/brand.css)
- [Contributing](CONTRIBUTING.md)
- [License](LICENSE.md)
- [Trademarks](TRADEMARKS.md)

## Files

The SVG file is the vector logo file.

The PNG files are generated exports from the SVG.

`tokens/brand.tokens.json` contains machine-readable colour, typography, spacing and radius values.

`tokens/brand.css` contains generated CSS custom properties.

`brand.manifest.json` lists the primary reference, token, asset and licence files.

## Development

```sh
npm ci
npm run build
npm run check
```

`npm run build` refreshes generated files.

`npm run check` validates the repository.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

See [LICENSE.md](LICENSE.md) and [TRADEMARKS.md](TRADEMARKS.md).
