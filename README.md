# Sabi website

This is the static site for [Sabi](https://github.com/pranav718/sabi). The checkout comparison and benchmark charts use recorded data. Browsing the site requires no Sabi server.

## Run locally

With Node.js 22 and npm installed, run these commands in the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Stop the development server before building the export.

## Build and host

Run `npm run build` and publish the contents of `out/` at the root of a static host. Include `_next/` for CSS and fonts. Serve directory indexes for `/slow-query/`, `/docs/`, `/storage/` and `/benchmarks/`. Return `404.html` with status 404 for unknown paths.

Check each route with a direct reload. Expand the database calls on the homepage, select a span and copy a command. With JavaScript disabled the calls, commands and reports should still be readable.

## Check the examples

- [checkout.json](checkout.json) and [slow-query.json](slow-query.json) record the repeated queries and slow query with their respective baselines. Run the [checkout demo](https://github.com/pranav718/sabi/blob/ccab164/docs/checkout-demo.md) to verify the span timings. Trace and span IDs change on each run.
- [public/reports](public/reports) contains the five original replay reports in run order. Follow the reproduction steps on `/benchmarks/` to collect a new set. Check the revision, workload, sync mode and machine details before replacing the reports. If a run fails or its verified count differs from its accepted count, investigate before publishing the set.
