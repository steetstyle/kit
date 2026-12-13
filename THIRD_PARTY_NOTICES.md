# Third-party notices

Kit UI is MIT-licensed (see [LICENSE](LICENSE)). It builds on the work below. Thank you to their authors.

## Code adapted into this repository

### shadcn/ui

The web components in `packages/ui` and the native components in `packages/ui-native` follow the structure, class names
and APIs of [shadcn/ui](https://github.com/shadcn-ui/ui), and the registry build produces shadcn-compatible output.
`packages/tokens/scripts/fixtures/shadcn-rose.css` is a theme in the shadcn format, used as a test fixture.

```
MIT License

Copyright (c) 2023 shadcn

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
```

## Dependencies

Dependencies are installed from npm and are not copied into this repository; each keeps its own license. The main ones:

| Package | License |
|---|---|
| React, React Native, Expo, Next.js, Vite, Storybook | MIT |
| Radix UI (`radix-ui`), `@rn-primitives/*` | MIT |
| Tailwind CSS, NativeWind, `class-variance-authority`, `tailwind-merge`, `clsx` | MIT |
| `cmdk`, Recharts, `react-native-svg` | MIT |
| `lucide-react`, `lucide-react-native` (icons) | ISC |

`pnpm licenses list --prod -r` lists every package. Apart from permissive licenses (MIT, ISC, Apache-2.0, BSD, 0BSD,
BlueOak, Unlicense, CC0) the tree contains a few packages under MPL-2.0 (`lightningcss`), CC-BY-4.0 (`caniuse-lite`
data), Python-2.0 (`argparse`) and LGPL-3.0-or-later (`@img/sharp-libvips-*`, a prebuilt image library that Next.js
installs). They are used as installed packages, unmodified; if you redistribute them in a bundle, follow their terms.

## Fonts

Themes name fonts (Inter, Plus Jakarta Sans, Space Grotesk, JetBrains Mono, all under the SIL Open Font License) or
system fonts. No font files are included in this repository.

## Trademarks

Kit UI is an independent project and is not affiliated with, endorsed by or sponsored by another company. "Reading" and
"the reference app" are trademarks of its owner. The `reading` theme and the example assistant screens are an
interface study modelled on the layout of the reference app. They use no another company logos, fonts or other assets, and all sample
content is fictional. Names of other products are the trademarks of their owners and are used only to describe compatibility.
