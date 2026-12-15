import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { districts, featured, organise } from "./districts.js";

const items = JSON.parse(
  readFileSync(new URL("./items.json", import.meta.url)),
);

test("every project has exactly one home", () => {
  const { shelves, home, order } = organise(items);
  assert.equal(order.length, items.length);
  assert.equal(new Set(order).size, items.length);
  items.forEach((item, i) => {
    const places = Object.keys(shelves).filter((p) => shelves[p].includes(i));
    assert.deepEqual(places, [home[i].place], item.id);
  });
});

test("unfinished projects stay in the Workshop", () => {
  const { home } = organise(items);
  items.forEach((item, i) => {
    assert.equal(home[i].place === "Workshop", !item.url, item.id);
  });
});

test("the shop sampler only lists real projects", () => {
  const ids = new Set(items.map((item) => item.id));
  for (const id of featured) assert.ok(ids.has(id), id);
  assert.equal(new Set(featured).size, featured.length);
});

test("districts carry the labels the signs and map need", () => {
  for (const d of districts) {
    assert.ok(d.place && d.theme && d.plaque, d.place);
    assert.match(d.hue, /^#[0-9a-f]{6}$/);
  }
  assert.throws(() => organise([...items, { id: "stray" }]), /no home/);
});
