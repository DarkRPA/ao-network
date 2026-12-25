import assert from "node:assert/strict";
import { test } from "node:test";
import { RecentSequenceRegistry } from "../../src/photon/RecentSequenceRegistry.ts";
import { ManualClock } from "../support/ManualClock.ts";

test("recuerda una clave hasta que caduca", function remembersKeysUntilExpiration() {
    const clock = new ManualClock();
    const registry = new RecentSequenceRegistry(clock, 100, 10);
    registry.add("a");
    clock.advance(99);
    assert.equal(registry.has("a"), true);
    clock.advance(1);
    assert.equal(registry.has("a"), false);
});

test("olvida las claves más antiguas al llenarse", function evictsOldestKeys() {
    const registry = new RecentSequenceRegistry(new ManualClock(), 100, 2);
    registry.add("a");
    registry.add("b");
    registry.add("c");
    assert.deepEqual([registry.has("a"), registry.has("b"), registry.has("c")], [false, true, true]);
});
