import { expect, test } from "vitest";
import { chunkTranscript } from "../src/server/retrieval/chunk-transcript";

test("chunkTranscript preserves WEBVTT timestamp and speaker attribution", () => {
  const chunks = chunkTranscript(`WEBVTT

1
00:00:07.560 --> 00:00:08.970
Manhattan Community Board 3: fancy new warnings.

2
00:00:11.880 --> 00:00:26.460
Clint Smeltzer: I took the intro from Linda and modified it.
`);

  expect(chunks).toHaveLength(1);
  expect(chunks[0]?.sourceRef).toBe(
    "transcript:1 | 00:00:07.560 --> 00:00:26.460 | Manhattan Community Board 3, Clint Smeltzer",
  );
  expect(chunks[0]?.speaker).toBe("Manhattan Community Board 3, Clint Smeltzer");
  expect(chunks[0]?.timestamp).toBe("00:00:07.560 --> 00:00:26.460");
  expect(chunks[0]?.content).toContain(
    "[00:00:07.560 --> 00:00:08.970] Manhattan Community Board 3: fancy new warnings.",
  );
  expect(chunks[0]?.content).toContain(
    "[00:00:11.880 --> 00:00:26.460] Clint Smeltzer: I took the intro from Linda and modified it.",
  );
});

test("chunkTranscript groups WEBVTT cues into retrieval-sized chunks", () => {
  const transcript = [
    "WEBVTT",
    ...Array.from({ length: 40 }, (_, index) =>
      [
        String(index + 1),
        `00:00:${String(index).padStart(2, "0")}.000 --> 00:00:${String(index + 1).padStart(2, "0")}.000`,
        `Speaker ${index % 2}: ${"This cue has enough text for grouping. ".repeat(4)}`,
      ].join("\n"),
    ),
  ].join("\n");

  const chunks = chunkTranscript(transcript);

  expect(chunks.length).toBeGreaterThan(1);
  expect(chunks.length).toBeLessThan(40);
  expect(chunks[0]?.sourceRef).toMatch(/00:00:00\.000 -->/);
});
