import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// The grader puts exactly one file in /input and expects the answer at
// /output/<same-id>.out. Work on raw bytes only: LF (0x0A) is the sole line
// separator, so CR, BOM, NUL, U+2028 and every other byte stay inside their
// line exactly as read. No text decoding happens anywhere.
const inputName = readdirSync("/input").find((name) => name.endsWith(".in")) ?? readdirSync("/input")[0];
const data = readFileSync(join("/input", inputName));
const outputName = inputName.replace(/\.in$/, ".out");
mkdirSync("/output", { recursive: true });

if (data.length === 0) {
  writeFileSync(join("/output", outputName), data);
} else {
  // Record [start, end) of every line. A trailing LF ends the last line and
  // does not create an extra empty line; a final line without LF still counts.
  const starts: number[] = [];
  const ends: number[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      starts.push(lineStart);
      ends.push(i);
      lineStart = i + 1;
    }
  }
  if (lineStart < data.length) {
    starts.push(lineStart);
    ends.push(data.length);
  }
  // Output is the input size, plus one LF when the input lacked a final LF.
  const extra = data[data.length - 1] === 10 ? 0 : 1;
  const out = Buffer.allocUnsafe(data.length + extra);
  let pos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const len = ends[k] - starts[k];
    if (len > 0) data.copy(out, pos, starts[k], ends[k]);
    pos += len;
    out[pos++] = 10;
  }
  writeFileSync(join("/output", outputName), out);
}
