export const providers = new Map([
  ["account", { name: "Аккаунт ChatGPT" }],
  ["openai", { name: "OpenAI Platform", key: "OPENAI_API_KEY", url: "https://api.openai.com/v1" }],
  ["openrouter", { name: "OpenRouter", key: "OPENROUTER_API_KEY", url: "https://openrouter.ai/api/v1", model: "openai/gpt-5.4" }],
  ["orcarouter", { name: "OrcaRouter", key: "ORCAROUTER_API_KEY", url: "https://api.orcarouter.ai/v1", model: "orcarouter/auto" }],
  ["custom", { name: "Свой сервер", key: "DEFCODEX_API_KEY" }],
]);

export function endpoint(value) {
  const url = new URL(value);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
      url.username || url.password || url.search || url.hash) {
    throw Error("Нужен HTTPS URL без авторизации, параметров и фрагмента. HTTP доступен локально.");
  }
  return url.href.replace(/\/+$/, "");
}

export function launchOptions(id, { url, model, key }, args, source = process.env) {
  const provider = providers.get(id);
  if (!provider) throw Error("Неизвестный провайдер");
  const env = { ...source };
  for (const name of Object.keys(env)) {
    if (["CODEX_API_KEY", "OPENAI_BASE_URL", "DEFCODEX_SESSION_API_KEY",
         ...Array.from(providers.values(), p => p.key)].includes(name.toUpperCase())) delete env[name];
  }
  const flags = [];
  const set = (name, value) => flags.push("-c", name + "=" + JSON.stringify(value));
  if (id === "account") {
    set("model_provider", "openai");
  } else {
    const name = "defcodex_" + id;
    const field = "model_providers." + name + ".";
    set("model_provider", name);
    set(field + "name", provider.name);
    set(field + "base_url", endpoint(provider.url || url));
    set(field + "wire_api", "responses");
    if (key) {
      env.DEFCODEX_SESSION_API_KEY = key;
      set(field + "env_key", "DEFCODEX_SESSION_API_KEY");
    } else if (id !== "custom") {
      throw Error("Задайте " + provider.key);
    }
    if (!model && !provider.model && id === "custom") throw Error("Укажите ID модели");
    if (model || provider.model) set("model", model || provider.model);
  }
  return { args: [...flags, ...args], env };
}
