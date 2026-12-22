import { mkdirSync, writeFileSync } from "node:fs";
import { allClips } from "../content";

// Lists every recording for scripts/generate-audio.py.
const target = process.argv[2] ?? "tmp/audio-manifest.json";
if (target.includes("/")) mkdirSync(target.slice(0, target.lastIndexOf("/")), { recursive: true });
const clips = allClips();
writeFileSync(target, JSON.stringify(clips, null, 1));
console.log(`${clips.length} recordings listed in ${target}`);
