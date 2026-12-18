import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { endpoint, launchOptions } from "./providers.mjs";

for (const [id, url] of Object.entries({
  openai: "https://api.openai.com/v1",
  orcarouter: "https://api.orcarouter.ai/v1",
  openrouter: "https://openrouter.ai/api/v1",
})) {
  test(id, () => {
    const { args, env } = launchOptions(id, { key: "test-secret", url: "https://wrong.invalid" }, ["exec", "hello"], { OPENAI_API_KEY: "other" });
    assert.ok(args.includes('model_providers.defcodex_' + id + '.base_url="' + url + '"'));
    assert.ok(!args.join(" ").includes("test-secret"));
    assert.deepEqual(env, { DEFCODEX_SESSION_API_KEY: "test-secret" });
    assert.deepEqual(args.slice(-2), ["exec", "hello"]);
    assert.throws(() => launchOptions(id, {}, []));
  });
}
test("account uses native authentication", () => {
  const { args, env } = launchOptions("account", {}, ["login"], { CODEX_API_KEY: "other", OPENAI_API_KEY: "other" });
  assert.deepEqual(args, ["-c", 'model_provider="openai"', "login"]);
  assert.deepEqual(env, {});
});
test("custom endpoint validation", () => {
  for (const url of ["http://example.org", "https://user:pass@example.org", "https://example.org/?key=x"])
    assert.throws(() => endpoint(url));
  assert.equal(endpoint("http://localhost:1234/v1/"), "http://localhost:1234/v1");
});

test("real CLI streams a local Responses API result", async t => {
  const home = await mkdtemp(join(tmpdir(), "defcodex-"));
  t.after(() => rm(home, { recursive: true, force: true, maxRetries: 3 }));
  let request;
  const server = createServer(async (req, res) => {
    if (req.url !== "/v1/responses") return res.writeHead(404).end();
    let data = "";
    for await (const chunk of req) data += chunk;
    request = { auth: req.headers.authorization, body: JSON.parse(data) };
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    const item = { type: "message", id: "msg_1", role: "assistant", content: [{ type: "output_text", text: "defcodex-ok" }] };
    for (const event of [
      { type: "response.created", response: { id: "resp_1" } },
      { type: "response.output_item.done", item, output_index: 0 },
      { type: "response.completed", response: { id: "resp_1", status: "completed", output: [item] } },
    ]) res.write("data: " + JSON.stringify(event) + "\n\n");
    res.end();
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const result = promisify(execFile)(process.execPath,
    ["index.mjs", "--provider", "custom", "exec", "--ephemeral", "--skip-git-repo-check", "test"], {
      timeout: 30000,
      env: { ...process.env, CODEX_HOME: home, DEFCODEX_BINARY: "", DEFCODEX_MODEL: "test-model",
        DEFCODEX_API_KEY: "fake-key", DEFCODEX_BASE_URL: "http://127.0.0.1:" + server.address().port + "/v1" },
    });
  result.child.stdin.end();
  const { stdout } = await result;
  assert.equal(request.auth, "Bearer fake-key");
  assert.equal(request.body.model, "test-model");
  assert.match(stdout, /defcodex-ok/);
});
