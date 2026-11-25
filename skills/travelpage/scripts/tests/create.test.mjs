import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const create = fileURLToPath(new URL("../create.mjs", import.meta.url));
const template = fileURLToPath(new URL("../../assets/template/", import.meta.url));
const run = (args, cwd) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });

function trip(project) {
  const file = path.join(project, "trip-data.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.metadata.tripId = "generator-fixture";
  data.metadata.title = "Fictional test";
  Object.assign(data.trip, {
    status: "draft",
    startDate: "2026-10-01",
    endDate: "2026-10-01",
    dayCount: 1,
  });
  data.days = [{ day: 1, date: "2026-10-01", title: "Fixture", schedule: [], locations: [] }];
  data.config.modules.itinerary = true;
  data.config.modules.todo = true;
  data.config.modules.ledger = true;
  fs.writeFileSync(file, JSON.stringify(data));
}

test("generator creates a clean TravelPage project and builds protected dist with all handbook modules", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "travelpage-generator-"));
  try {
    const project = path.join(temporary, "site");
    const generated = run([create, project]);
    assert.equal(generated.status, 0, generated.stderr);
    trip(project);
    fs.writeFileSync(path.join(project, ".dev.vars"), "ACCESS_CODE_HASH=synthetic-private-hash");
    const built = run(["scripts/build.mjs"], project);
    assert.equal(built.status, 0, built.stderr);
    const html = fs.readFileSync(path.join(project, "dist/index.html"), "utf8");
    assert.match(html, /<title>TravelPage<\/title>/);
    for (const id of ["flights", "stays", "route", "itinerary", "prep", "materials", "ledger-view", "ticket-dialog"])
      assert.ok(html.includes(`id="${id}"`), `preserve ${id}`);
    assert.ok(fs.existsSync(path.join(project, "functions/api/trip/[[tripId]].js")));
    assert.equal(fs.existsSync(path.join(project, "dist/server")), false);
    assert.equal(fs.existsSync(path.join(project, "dist/.dev.vars")), false);
    assert.equal(html.includes("synthetic-private-hash"), false);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(project, "dist/_routes.json"), "utf8")).include, ["/*"]);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test("unknown switches and existing destinations reject before writing; template credential files are excluded", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "travelpage-negative-"));
  try {
    for (const badArgs of [
      [create],
      [create, path.join(temporary, "flag"), "--unknown", "value"],
      [create, path.join(temporary, "extra"), "unexpected"],
    ]) {
      const target = badArgs[1];
      assert.notEqual(run(badArgs).status, 0);
      if (target) assert.equal(fs.existsSync(target), false);
    }
    assert.notEqual(run([create, temporary]).status, 0);

    const key = "synthetic-template-credential";
    const skill = path.join(temporary, "isolated-skill");
    fs.mkdirSync(path.join(skill, "scripts"), { recursive: true });
    fs.copyFileSync(create, path.join(skill, "scripts/create.mjs"));
    fs.cpSync(template, path.join(skill, "assets/template"), {
      recursive: true,
      filter: (name) => !name.split(path.sep).includes("node_modules"),
    });
    fs.writeFileSync(path.join(skill, "assets/template/.dev.vars"), key);
    fs.writeFileSync(path.join(skill, "assets/template/.env.local"), key);
    const generated = path.join(temporary, "filtered");
    const result = run([path.join(skill, "scripts/create.mjs"), generated]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.existsSync(path.join(generated, ".dev.vars")), false);
    assert.equal(fs.existsSync(path.join(generated, ".env.local")), false);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test("build rejects symlinked runtime files instead of publishing server credentials", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "travelpage-symlink-"));
  try {
    for (const [index, relative] of ["app.js", "styles.css", "handbook.css"].entries()) {
      const project = path.join(temporary, String(index));
      assert.equal(run([create, project]).status, 0);
      trip(project);
      const input = path.join(project, relative);
      const secret = path.join(project, ".dev.vars");
      fs.writeFileSync(secret, "SESSION_SECRET=synthetic-symlink-secret");
      fs.renameSync(input, `${input}.original`);
      fs.symlinkSync(secret, input);
      const built = run(["scripts/build.mjs"], project);
      assert.notEqual(built.status, 0, `must reject ${relative}`);
      assert.match(built.stderr, /symlink rejected|regular file within the project/);
      assert.equal(fs.existsSync(path.join(project, "dist")), false);
    }
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test("build rejects trip credential aliases and prefixed keys before dist exists", () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "travelpage-credential-"));
  try {
    const cases = [
      { OPENAI_API_KEY: "synthetic-server-credential" },
      { openaiApiKey: "synthetic-server-credential" },
      { CLOUDFLARE_API_TOKEN: "synthetic-server-credential" },
      { note: "sk-proj-" + "A_b-".repeat(12) },
      { note: "sk-svcacct-" + "A_b-".repeat(12) },
    ];
    for (const [index, value] of cases.entries()) {
      const project = path.join(temporary, `case-${index}`);
      assert.equal(run([create, project]).status, 0);
      trip(project);
      const file = path.join(project, "trip-data.json");
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      data.metadata.extra = value;
      fs.writeFileSync(file, JSON.stringify(data));
      const built = run(["scripts/build.mjs"], project);
      assert.notEqual(built.status, 0, `case/${index}`);
      assert.match(built.stderr, /Credential field cannot enter trip data|Credential pattern found/);
      assert.equal(fs.existsSync(path.join(project, "dist")), false);
    }
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});
