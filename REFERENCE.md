# PolyBridge Brand Reference

## Logo Files

Asset name: PolyBridge mark

Vector SVG:

- `assets/logo/svg/polybridge-mark.svg`

PNG exports:

- `assets/logo/png/polybridge-mark-256.png` - 256 x 256
- `assets/logo/png/polybridge-mark-512.png` - 512 x 512
- `assets/logo/png/polybridge-mark-1024.png` - 1024 x 1024

The logo files use transparent backgrounds.

SVG SHA-256:

```text
c6f3c98cbfad6b29c5aa97be2ac423fc7f0811f26b6ff1102b493ec91942570b
```

## Colours

### Core

| Name | Value |
| --- | --- |
| Ink | `#071423` |
| Cream | `#FAF7EF` |
| Cream soft | `#F5F1E9` |
| Cream deep | `#F1EDE4` |
| White | `#FFFFFF` |

### Text

| Name | Value |
| --- | --- |
| Body | `#37494A` |
| Muted | `#4D605E` |
| Quiet | `#2A3F3D` |
| Subtle | `#93A09E` |

### Editorial Accents

| Name | Value |
| --- | --- |
| Terracotta | `#A9705F` |
| Dusty pink | `#D5A89A` |
| Warm ivory | `#F8EFE0` |
| Soft rose | `#C08A75` |

### Supporting Signals

| Name | Value |
| --- | --- |
| Dusty blue | `#5E88AC` |
| Signal blue | `#9AC1E4` |
| Signal blue tint | `#C3DAEE` |
| Sage | `#7A8556` |
| Mint | `#B1D3C0` |
| Pale yellow | `#F2C57C` |

### Logo Artwork

| Name | Value |
| --- | --- |
| Logo blue | `#00A8FF` |
| Logo amber | `#F59E0B` |

## Typography

Primary sans-serif:

```css
font-family: Manrope, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
```

Available sans-serif weights:

- 400 regular
- 500 medium
- 600 semibold
- 700 bold

Editorial display stack:

```css
font-family: Georgia, "Times New Roman", "Liberation Serif", serif;
font-weight: 400;
line-height: 1.1;
letter-spacing: -0.022em;
```

Technical monospace:

```css
font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
```

## Spacing And Radius

| Token | Value |
| --- | --- |
| Compact spacing | `8px` |
| Standard spacing | `16px` |
| Control radius | `6px` |
| Card radius | `8px` |

## CSS Variables

CSS variables are generated in `tokens/brand.css`.

Variable names use the `--pb-` prefix.

Example:

```css
.polybridge-surface {
  background: var(--pb-color-core-cream);
  color: var(--pb-color-core-ink);
  font-family: var(--pb-font-family-sans);
}
```
