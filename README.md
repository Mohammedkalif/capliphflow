# CaliphFlow website

A local React, Vite and Tailwind CSS site for Caliph, the modular PyTorch framework distributed as `caliphflow`. The site includes an animated transformer diagram, four Python examples and searchable documentation. The browser displays the Python examples for use in a separate Python environment.

## Open or develop

Open `dist/preview.html` directly in a browser for the local preview. For development, use Node.js 20.19 or a supported release from 22.12 onward. From this directory, run the following commands.

```sh
npm ci
npm run dev
```

Run `npm run build` to recreate `dist/`. Serve that directory as a static website or run `npm run preview` to check the production output. Hash navigation works without server rewrites. The build also generates the local preview with inline JavaScript, CSS, fonts and logo. Keep the license files alongside it.

## Content and attribution

The site documents the CaliphFlow 0.2.0 API. The website builds independently of the Python package.

- `src/docs/` contains the reference entries, tutorials and Python examples. Edit `index.js` to change group order. The API index and search results use the names and method signatures in each entry.
- `src/Docs.jsx` renders the documentation, including links to individual classes and methods. The installation page contains only the package command.
- `src/samples/` contains the four original Python sample scripts. Their displayed output shapes were checked locally.
- `src/TransformerArt.jsx` draws a simplified model path. The animation illustrates data flow and does not report runtime telemetry.
- The framework documentation and samples are covered by `public/framework-license.txt`. The Inter font license is in `public/inter-license.txt`. No model weights, datasets or training artifacts are included.

[Desktop screenshot](previews/desktop.png) · [Mobile screenshot](previews/mobile.png)
