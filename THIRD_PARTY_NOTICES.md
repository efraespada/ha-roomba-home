# Third-party notices

The specification standard and template under `specs/` are adapted from [vypdev/copilot](https://github.com/vypdev/copilot), specification README blob `5c665bc921e51ebe81c72de1ef993b3f2110030e` and template blob `2c20640d3b9e6812ddf02cdecfe7752e5a6b09fa`, retrieved on 2026-11-23. The upstream GitHub Actions lifecycle is not installed in this repository.

The three unmodified catalog validation modules under `scripts/vendor/copilot_sdd/`
come from the same MIT-licensed repository, retrieved on 2026-11-23:

| Module | Upstream Git blob |
|---|---|
| `infrastructure/specification_catalog_validator.cjs` | `dbd5b954ac848787c01e9fbdaec8c2a4c398c19a` |
| `infrastructure/specification_catalog_publication.cjs` | `3391c7b331aa108acd21b44ec39ac0c2823946f4` |
| `domain/specification_catalog_path_policy.cjs` | `33c5478cf95323900af5030e4e8ac715e5a9f04b` |

MIT License

Copyright (c) 2026 vypdev

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Roomba Home artwork

The integration icon is based on the Roomba Home iOS app artwork supplied by
the user. Roomba Home, iRobot and their artwork belong to their respective
owners. The images identify the supported service; this project is independent
and is not an official iRobot integration. The MIT notice above applies to the
vendored specification tooling, not to the Roomba Home artwork.

## Floor plan font

The integration includes the unmodified, hinted Noto Sans Regular from the
[Noto Sans 2.015 release](https://github.com/notofonts/latin-greek-cyrillic/releases/tag/NotoSans-v2.015).
The font is copyright 2022 The Noto Project Authors and licensed under the SIL
Open Font License 1.1. The [license](custom_components/roomba_home/fonts/OFL.txt)
ships with the font.


## Dashboard components

The dashboard bundles selected controls, forms, and layouts from [vypdev/ha-ui](https://github.com/vypdev/ha-ui)
version `0.1.0-next.5`, with the Lit runtime. The
[bundled notices](custom_components/roomba_home/frontend/vendor/ha-ui-notices.txt)
include the applicable licenses and adaptations.
