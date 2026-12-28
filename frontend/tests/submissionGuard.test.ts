import assert from "node:assert/strict";
import test from "node:test";
import { createSubmissionGate } from "../src/services/submissionGuard.ts";

test("blocks rapid duplicate concurrent submissions", async () => {
  const gate = createSubmissionGate();
  let calls = 0;

  let releaseFirst!: () => void;
  const firstPromise = gate.run(
    () =>
      new Promise<string>((resolve) => {
        calls += 1;
        releaseFirst = () => resolve("ok-1");
      })
  );

  assert.equal(gate.isInFlight(), true);

  const duplicate = await gate.run(async () => {
    calls += 1;
    return "duplicate";
  });
  assert.equal(duplicate.executed, false);
  assert.equal(calls, 1);

  releaseFirst();
  const firstResult = await firstPromise;
  assert.equal(firstResult.executed, true);
  assert.equal(firstResult.result, "ok-1");
  assert.equal(gate.isInFlight(), false);
});

test("releases guard after failure so subsequent submissions succeed", async () => {
  const gate = createSubmissionGate();

  await assert.rejects(
    () =>
      gate.run(async () => {
        throw new Error("network failure");
      }),
    /network failure/
  );

  assert.equal(gate.isInFlight(), false);

  const next = await gate.run(async () => "recovered");
  assert.equal(next.executed, true);
  assert.equal(next.result, "recovered");
  assert.equal(gate.isInFlight(), false);
});
