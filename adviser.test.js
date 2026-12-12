import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adviser } from "./adviser.js";
const items = JSON.parse(
  readFileSync(new URL("./items.json", import.meta.url)),
);
const places = [
  "Jetty",
  "Schoolhouse",
  "Workshop",
  "Shop",
  "Shipyard",
  "Inn",
  "Institute",
  "Old Fort",
  "Orchard",
  "Lighthouse",
  "Paul’s Study",
].map((name) => [name]);
const shelves = {
  Schoolhouse: [0, 1, 2, 3, 4, 5, 6, 28, 29, 30],
  Institute: [7, 8, 9, 10, 11, 12],
  Shipyard: [13, 14, 15, 16, 17, 18, 19],
  "Old Fort": [20, 21],
  Inn: [22, 23, 24, 25],
  Workshop: [26, 27],
};
const guide = () => adviser(items, places, shelves, []);
test("all catalogue titles and their follow-ups resolve to the right project", () => {
  const ask = guide();
  items.forEach((item, id) => {
    assert.deepEqual(ask(item.title).ids, [id], item.title);
    assert.ok(ask("How do I use it?").text);
    assert.ok(shelves[places[ask("Where is it?").place][0]].includes(id));
  });
});
test("comparison keeps both actual suggestions, including after more detail", () => {
  const ask = guide();
  const a = ask("I teach academic writing to four students").ids[0];
  assert.ok([24, 25, 22].includes(a));
  const b = ask("another option").ids[0];
  assert.notEqual(a, b);
  assert.ok(ask("Why that one?").text.includes(items[b].desc));
  assert.deepEqual(ask("compare the two").ids, [a, b]);
  assert.deepEqual(ask("Compare Speakathon and Writeathon").ids.sort(), [1, 2]);
});
test("switches between solo and group writing", () => {
  const ask = guide();
  assert.ok(shelves.Inn.includes(ask("a writing game with friends").ids[0]));
  assert.ok([0, 1, 3].includes(ask("What about on my own?").ids[0]));
  assert.ok(shelves.Inn.includes(ask("with friends").ids[0]));
});
test("nearby places, project requests and limits", () => {
  const ask = guide();
  assert.equal(ask("what's nearby?", 9).place, 9);
  assert.equal(ask("I need somewhere quiet").place, 8);
  assert.equal(ask("Who are you?").place, 10);
  assert.equal(ask("I want to practise speaking").ids[0], 2);
  assert.equal(ask("a space game with a story").place, 4);
  assert.equal(ask("what's the weather in Prague?").ids, undefined);
});
