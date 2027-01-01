# Sabi website

This is the static site for [Sabi](https://github.com/pranav718/sabi). The checkout comparison and benchmark charts use recorded data. Browsing the site requires no Sabi server.

## Run locally

With Node.js 22 and npm installed, run these commands in the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Stop the development server before building the export.

Next.js renders the pages from TypeScript. Tailwind CSS handles layout, typography and responsive styles. [site.css](site.css) defines the theme, shared styles and animations.

Both `npm run dev` and `npm run build` compile the interactive scripts in [browser](browser) to JavaScript in `public/`. When editing those scripts, run `npm run browser -- --watch` in a second terminal and reload the page after saving.

## Build and host

Run `npm run build` and publish the contents of `out/` at the root of a static host. Include `_next/` for CSS and fonts. Serve directory indexes for `/slow-query/`, `/docs/`, `/storage/` and `/benchmarks/`. Return `404.html` with status 404 for unknown paths.

Reload each route in development and check the browser console for hydration warnings. Repeat the interaction checks on the static export, which runs without the Next.js client runtime. Copy a command and check that the terminal label stays out of the clipboard. With JavaScript disabled, the calls, commands, checkout drawing and reports should still be readable.

## Check the animations

- Replay the checkout and pause it. Focus the slider and use the arrow keys to reach 19 ms. The second query starts at that point. The baseline request finishes at 29 ms. On the slow query page, the retry marker sits at 125 ms. The clock runs at 1/32 speed.
- Select Show difference. The striped interval should cover 10 to 19 ms on both pages. The remaining queries add 99 ms in the first case and the longer query adds 221 ms in the second.
- Select call 7, follow Find in storage and switch to Offline archive. The seventh query should stay marked. Follow Back to call 7 and check that the same span is selected. From the slow query example, Find in storage should instead select request 10.
- On the storage page, select request 9. Its twelve queries should align with twelve short marks. Request 10 has one query and a retry at 125 ms.
- Switch from Before flush to On disk to Offline archive. The selected trace ID and duration stay fixed. The command under the chart adds `--archive` for offline reads.
- Hover over either timeline to inspect that instant in both requests. Move away to restore the clock. Hover over a request to preview it. Click or tap to keep it selected. Escape restores the last selection.
- Enable reduced motion. The slider and request selector should still work by hand, with automatic playback controls hidden.

## Check the examples

- [recording.json](recording.json) contains ten synthetic checkouts in start order. The eighth request is the 29 ms reference for both comparisons. The ninth includes a warning on the root span. The tenth includes a retry on the query span. Run the [checkout demo](https://github.com/pranav718/sabi/blob/ccab164/docs/checkout-demo.md) to verify the span timings. Trace and span IDs change on each run.
- [public/reports](public/reports) contains the five original replay reports in run order. Follow the reproduction steps on `/benchmarks/` to collect a new set. Check the revision, workload, sync mode and machine details before replacing the reports. If a run fails or its verified count differs from its accepted count, investigate before publishing the set.
