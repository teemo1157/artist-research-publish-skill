import path from "node:path";
import {
  fail,
  parseArgs,
  readJson,
  requireArg,
  resolveProjectRoot,
  STAGES,
  STAGE_STATUSES,
  writeJsonAtomic,
} from "./lib.mjs";

try {
  const args = parseArgs(process.argv.slice(2));
  const root = resolveProjectRoot(requireArg(args, "project"));
  const stage = requireArg(args, "stage");
  const status = requireArg(args, "status");
  if (!STAGES.includes(stage)) throw new Error(`Unknown stage: ${stage}`);
  if (!STAGE_STATUSES.includes(status)) throw new Error(`Invalid status: ${status}`);

  const statePath = path.join(root, "state.json");
  const state = readJson(statePath);
  const previous = state.stages[stage] || {artifacts: [], notes: []};
  const now = new Date().toISOString();
  const next = {
    ...previous,
    status,
    artifacts: [...new Set([...(previous.artifacts || []), ...(args.artifact ? [args.artifact] : [])])],
    notes: [...(previous.notes || []), ...(args.note ? [args.note] : [])],
  };
  if (status === "in_progress" && !next.started_at) next.started_at = now;
  if (status === "complete") next.completed_at = now;
  state.stages[stage] = next;
  state.updated_at = now;

  if (!args["dry-run"]) writeJsonAtomic(statePath, state);
  console.log(JSON.stringify({ok: true, dry_run: Boolean(args["dry-run"]), stage, previous, next}, null, 2));
} catch (error) {
  fail(error);
}
