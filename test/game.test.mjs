import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root), "utf8");
const data = /<script id="data">([\s\S]*?)<\/script>/.exec(read("index.html"))[1];
const T = new Function(`${data};return T`)();
const each = (rounds, fn) => {
  for (const grade in T) for (const topic in T[grade]) for (let i = 0; i < rounds; i++) fn(grade, topic, T[grade][topic][2](10, (i % 3) + 1));
};
const plain = (s) => s.replace(/\u00a0/g, "").replace(/−/g, "-").replace(/·/g, "*").replace(/:/g, "/");

test("every topic gives ten valid questions", () => {
  each(150, (grade, topic, qs) => {
    assert.equal(qs.length, 10, topic);
    for (const q of qs) {
      const info = `${topic}: ${JSON.stringify(q)}`;
      assert.doesNotMatch(JSON.stringify(q), /undefined|NaN/, info);
      if (q.o) {
        assert.ok(q.o.includes(q.a), info);
        assert.equal(new Set(q.o).size, q.o.length, info);
      } else assert.match(q.a, /^\d+$/, info);
      // Bare sums are calculated again, independently.
      const sum = plain(q.q);
      if (/^[\d ()+\-*/]+=$/.test(sum)) assert.equal(String(new Function(`return ${sum.slice(0, -1)}`)()), q.a, info);
    }
  });
});

test("topics have enough different questions", () => {
  for (const grade in T) for (const topic in T[grade]) {
    const seen = new Set();
    for (let i = 0; i < 15; i++) for (const q of T[grade][topic][2](200, 2)) seen.add([q.tx, q.q, q.a, q.say, q.pic].join("|"));
    assert.ok(seen.size >= (topic === "nasob" ? 36 : 40), `${topic}: ${seen.size}`);
  }
});

test("every spoken English word and every Czech word problem has a recording", () => {
  const en = JSON.parse(read("hlas-en.json"));
  const cs = JSON.parse(read("hlas-cs.json"));
  const slug = (t) => t.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
  each(150, (grade, topic, qs) => {
    for (const q of qs) {
      if (q.say) assert.ok(en[slug(q.say)], q.say);
      if (topic === "slovni2") assert.ok(cs[q.q], q.q);
    }
  });
});

test("the service worker saves only files that exist, and its version is current", () => {
  const shell = JSON.parse(/const SHELL = (\[[^\]]*\])/.exec(read("sw.js"))[1]);
  // One missing file makes the whole installation fail.
  for (const f of shell) assert.ok(f === "./" || existsSync(new URL(f, root)), `${f} does not exist`);
  for (const [, f] of read("index.html").matchAll(/(?:url\(|fetch\('|href=")((?:fonts|icons|hlas|manifest)[^)'"]+)/g)) assert.ok(shell.includes(f), `${f} is not saved for offline`);
  execFileSync(process.execPath, [new URL("tools/stamp.mjs", root).pathname, "--check"]);
});
