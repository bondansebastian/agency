// Dry run: makes record.mjs play a scenario about four times faster, to check it before the real recording.
//   NODE_OPTIONS="--import <this file, full path>" node record.mjs --scenario <file.mjs> --url <url> ...
// It shortens the pauses (captions, cards) of 0.3 to 12 seconds. Longer timers are timeouts and stay as they
// are. Only record.mjs is affected, so an app started by --serve runs normally.
if ((process.argv[1] ?? "").endsWith("record.mjs")) {
  const original = globalThis.setTimeout;
  const fast = (callback, ms, ...rest) => original(callback, ms >= 300 && ms <= 12000 ? ms / 4 : ms, ...rest);
  globalThis.setTimeout = Object.assign(fast, original);
}
