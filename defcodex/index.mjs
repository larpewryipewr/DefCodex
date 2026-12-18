#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { input, select, password } from "@inquirer/prompts";
import { providers, launchOptions, endpoint } from "./providers.mjs";

async function main() {
  const args = process.argv.slice(2);
  const interactive = process.stdin.isTTY && process.stdout.isTTY;
  if (args[0] === "--help" || args[0] === "-h") {
    console.log("DefCodex 0.1.0\n  defcodex [--provider " + [...providers.keys()].join("|") +
      "] [аргументы Codex]\n  defcodex --provider account login\n  defcodex --provider account --help");
    return;
  }
  let id = process.env.DEFCODEX_PROVIDER;
  if (args[0] === "--provider") {
    args.shift();
    id = args.shift();
    if (!id) throw Error("После --provider укажите провайдера");
  }
  if (!id && ["--version", "-V", "login", "logout"].includes(args[0])) id = "account";
  if (!id) {
    if (!interactive) throw Error("Укажите --provider. Список доступен в defcodex --help");
    console.log("\n  >_  DefCodex   /   0.1.0\n");
    id = await select({
      message: "Через что подключиться?",
      choices: Array.from(providers, ([value, p]) => ({ name: p.name, value })),
    });
  }
  const provider = providers.get(id);
  if (!provider) throw Error("Неизвестный провайдер. См. defcodex --help");
  const settings = {};
  if (provider.key) {
    if (id === "custom") {
      const url = process.env.DEFCODEX_BASE_URL || (interactive && await input({
        message: "Базовый URL Responses API", default: "http://localhost:1234/v1",
      }));
      if (!url) throw Error("Задайте DEFCODEX_BASE_URL");
      settings.url = endpoint(url);
      console.error("Сервер DefCodex: " + settings.url);
    }
    settings.model = process.env.DEFCODEX_MODEL;
    if (!settings.model && interactive && !args.length) {
      settings.model = await input({
        message: "ID модели" + (id === "openai" ? " (Enter — выбор Codex)" : ""),
        default: provider.model,
        required: id === "custom",
      });
    }
    // Do not send an existing custom key to a newly typed server.
    if (id !== "custom" || process.env.DEFCODEX_BASE_URL) settings.key = process.env[provider.key];
    if (!settings.key && interactive) {
      settings.key = await password({
        message: provider.key + (id === "custom" ? " (Enter — без ключа)" : ""),
        mask: "*",
      });
    }
  }
  const options = launchOptions(id, settings, args);
  const binary = process.env.DEFCODEX_BINARY;
  const root = dirname(createRequire(import.meta.url).resolve("@openai/codex/package.json"));
  const program = binary || process.execPath;
  const prefix = binary ? [] : [join(root, "bin", "codex.js")];
  if (id === "account" && !["login", "logout", "--help", "--version", "-V", "-h"].includes(args[0])) {
    const status = spawnSync(program, [...prefix, "login", "status"], {
      env: options.env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
    });
    if (status.error) throw status.error;
    if (status.status === 0 && !/using ChatGPT/i.test(status.stderr + status.stdout)) {
      throw Error("В Codex сохранён другой способ входа. Для ChatGPT выполните defcodex login");
    }
    if (status.status !== 0 && !interactive) throw Error("Сначала выполните defcodex login");
  }
  const child = spawn(program, [...prefix, ...options.args],
    { env: options.env, stdio: "inherit" });
  child.on("error", err => { console.error(err.message); process.exitCode = 1; });
  child.on("exit", code => { process.exitCode = code ?? 1; });
}

main().catch(error => {
  if (error.name === "ExitPromptError") process.exitCode = 130;
  else {
    console.error("DefCodex: " + error.message);
    process.exitCode = 1;
  }
});
