"""Creates the seed recordings with Kokoro-82M (Apache 2.0). Existing files are kept.

    pip install kokoro-onnx soundfile numpy        # ffmpeg must be on PATH
    npm run audio:manifest
    python scripts/generate-audio.py tmp/audio-manifest.json --model kokoro.onnx --voices voices.bin

Run several copies with --shard 0/3, 1/3, 2/3 to use more processor cores,
then once more without --shard to write storage/audio/seed/index.json.
"""

import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

PAUSE_SECONDS = 0.45


def phonemes(engine, text, lang, say):
    """The sounds of a text, with the corrected words swapped in."""
    sounds = engine.tokenizer.phonemize(text, lang)
    for word, wanted in say.items():
        # Stress can differ between a word alone and the same word in a sentence.
        usual = engine.tokenizer.phonemize(word, lang).strip().replace("ˈ", "").replace("ˌ", "")
        letters = "[ˈˌ]?".join(map(re.escape, usual))
        sounds, found = re.subn(rf"(?<!\S)[ˈˌ]?{letters}(?=[\s.,!?]|$)", wanted, sounds)
        if not found:
            raise ValueError(f"'{word}' ({usual}) not found in '{text}' ({sounds})")
    return sounds


def synthesize(engine, clip):
    lang = "en-gb" if clip["accent"] == "GB" else "en-us"
    parts, rate = [], 24000
    for line in clip["lines"]:
        # A lone word is clipped at the edges unless it ends like a sentence.
        text = line["text"] if line["text"][-1] in ".!?" else line["text"] + "."
        say = line.get("say")
        spoken = phonemes(engine, text, lang, say) if say else text
        samples, rate = engine.create(spoken, voice=line["voice"], lang=lang, speed=0.92, is_phonemes=bool(say))
        if parts:
            parts.append(np.zeros(int(rate * PAUSE_SECONDS), dtype=np.float32))
        parts.append(samples)
    edge = np.zeros(int(rate * 0.12), dtype=np.float32)
    return np.concatenate([edge, *parts, edge]), rate


def write_mp3(samples, rate, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, samples, rate)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", wav.name, "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000",
             "-ac", "1", "-b:a", "48k", "-map_metadata", "-1", str(target)],
            check=True,
        )


def duration_ms(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         check=True, capture_output=True, text=True)
    return round(float(out.stdout) * 1000)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest")
    parser.add_argument("--model", default="kokoro.onnx")
    parser.add_argument("--voices", default="voices.bin")
    parser.add_argument("--out", default="storage/audio")
    parser.add_argument("--shard")
    args = parser.parse_args()
    clips, out = json.loads(Path(args.manifest).read_text()), Path(args.out)

    mine = clips
    if args.shard:
        index, total = map(int, args.shard.split("/"))
        mine = clips[index::total]
    todo = [c for c in mine if not (out / c["key"]).exists()]
    if todo:
        from kokoro_onnx import Kokoro
        engine = Kokoro(args.model, args.voices)
        for n, clip in enumerate(todo, 1):
            samples, rate = synthesize(engine, clip)
            write_mp3(samples, rate, out / clip["key"])
            print(f"{n}/{len(todo)}", flush=True)

    if not args.shard:
        index = {c["key"]: {"bytes": (out / c["key"]).stat().st_size, "ms": duration_ms(out / c["key"])} for c in clips}
        (out / "seed" / "index.json").write_text(json.dumps(index, indent=0, sort_keys=True))
        print(f"index.json: {len(index)} recordings")


if __name__ == "__main__":
    main()
