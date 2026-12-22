// Negative control: keep one referenced handle after otherwise successful SSR.
if (process.argv[1]?.endsWith('/smoke-v5.mjs')) setInterval(() => {}, 60_000);
