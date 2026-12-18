<p align="center"><img src="defcodex/logo.png" width="180" alt="DefCodex"></p>

# DefCodex

Неофициальный форк [OpenAI Codex CLI](https://github.com/openai/codex) для Linux и Windows 11.
Выберите провайдера стрелками в терминале и нажмите Enter. После выбора откроется интерфейс Codex.
Чтобы сменить провайдера, выйдите через `/quit` и снова запустите DefCodex.

## Быстрый запуск

Установите Git и [Node.js 24 LTS](https://nodejs.org/). В терминале Linux или PowerShell на Windows 11 выполните

```sh
git clone --depth 1 https://github.com/larpewryipewr/DefCodex.git
cd DefCodex/defcodex
npm ci
node index.mjs
```

Для запуска из любого проекта выполните `npm link` в той же папке, перейдите в каталог проекта и запустите `defcodex`.
Если PowerShell блокирует скрипты npm, используйте `npm.cmd` и `defcodex.cmd`.

| Пункт меню | ID для --provider | Авторизация | Модель по умолчанию |
| --- | --- | --- | --- |
| Аккаунт ChatGPT | account | Вход через Codex, командой `defcodex login` | Выбор Codex |
| OpenAI Platform | openai | OPENAI_API_KEY | Выбор Codex |
| OpenRouter | openrouter | OPENROUTER_API_KEY | openai/gpt-5.4 |
| OrcaRouter | orcarouter | ORCAROUTER_API_KEY | orcarouter/auto |
| Свой сервер | custom | DEFCODEX_API_KEY или пустой ввод | Введите ID модели |

При первом запуске с аккаунтом следуйте инструкциям Codex для входа в ChatGPT.
Используется текущая сессия Codex. Подписка ChatGPT и расходы на API учитываются отдельно.
Ключи API можно вводить скрыто на один запуск. DefCodex не записывает их в конфигурацию и не передаёт в аргументах командной строки.
Используйте доверенные серверы и проекты. Выбранный сервер получает запросы и контекст кода.

Для своего сервера укажите базовый адрес, например `http://localhost:1234/v1`. Нужны потоковый Responses API и поддержка инструментов. Codex добавляет `/responses` сам. Для удалённых серверов используйте HTTPS.
Для автоматизации задайте DEFCODEX_PROVIDER, DEFCODEX_MODEL, ключ из таблицы и для custom — DEFCODEX_BASE_URL.
При ручном вводе адреса ключ тоже нужно ввести вручную.

```sh
defcodex --provider account login status
defcodex --provider openrouter
defcodex --provider orcarouter exec "Объясни структуру проекта"
```

## Разработка

Изменения DefCodex расположены в [defcodex](defcodex). Команда `npm test` в этой папке проверяет настройки и запускает Codex с локальным тестовым сервером без платных запросов.
По умолчанию используется готовый движок `@openai/codex@0.179.0` из npm. Для работы с исходниками форка соберите `cargo build --release --bin codex` в `codex-rs` и задайте DEFCODEX_BINARY равным абсолютному пути к собранному `codex` или `codex.exe`.
Лицензия исходного проекта — [Apache-2.0](LICENSE), см. [NOTICE](NOTICE).

---

## Документация исходного проекта OpenAI Codex

<p align="center"><strong>Codex CLI</strong> is a coding agent from OpenAI that runs locally on your computer.
<p align="center">
  <img src="https://github.com/openai/codex/blob/main/.github/codex-cli-splash.png" alt="Codex CLI splash" width="80%" />
</p>
</br>
If you want Codex in your code editor (VS Code, Cursor, Windsurf), <a href="https://developers.openai.com/codex/ide">install in your IDE.</a>
</br>If you want the desktop app experience, run <code>codex app</code> or visit <a href="https://chatgpt.com/codex?app-landing-page=true">the Codex App page</a>.
</br>If you are looking for the <em>cloud-based agent</em> from OpenAI, <strong>Codex Web</strong>, go to <a href="https://chatgpt.com/codex">chatgpt.com/codex</a>.</p>

---

## Quickstart

### Installing and running Codex CLI

Run the following on Mac or Linux to install Codex CLI:

```shell
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

Run the following on Windows to install Codex CLI:

```shell
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
```

The standalone installers download from `https://releases.openai.com/codex` by default and fall back to GitHub Releases if a metadata or asset download is unavailable. To force GitHub Releases, set `CODEX_INSTALLER_USE_RELEASES_OPENAI_COM` to `false` (`0` and `no` are also accepted):

```shell
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_INSTALLER_USE_RELEASES_OPENAI_COM=false sh
```

```powershell
$env:CODEX_INSTALLER_USE_RELEASES_OPENAI_COM='false'; irm https://chatgpt.com/codex/install.ps1 | iex
```

Codex CLI can also be installed via the following package managers:

```shell
# Install using npm
npm install -g @openai/codex
```

```shell
# Install using Homebrew
brew install --cask codex
```

Then simply run `codex` to get started.

<details>
<summary>You can also go to the <a href="https://github.com/openai/codex/releases/latest">latest GitHub Release</a> and download the appropriate binary for your platform.</summary>

Each GitHub Release contains many executables, but in practice, you likely want one of these:

- macOS
  - Apple Silicon/arm64: `codex-aarch64-apple-darwin.tar.gz`
  - x86_64 (older Mac hardware): `codex-x86_64-apple-darwin.tar.gz`
- Linux
  - x86_64: `codex-x86_64-unknown-linux-musl.tar.gz`
  - arm64: `codex-aarch64-unknown-linux-musl.tar.gz`

Each archive contains a single entry with the platform baked into the name (e.g., `codex-x86_64-unknown-linux-musl`), so you likely want to rename it to `codex` after extracting it.

</details>

### Using Codex with your ChatGPT plan

Run `codex` and select **Sign in with ChatGPT**. We recommend signing into your ChatGPT account to use Codex as part of your Plus, Pro, Business, Edu, or Enterprise plan. [Learn more about what's included in your ChatGPT plan](https://help.openai.com/en/articles/11369540-codex-in-chatgpt).

You can also use Codex with an API key, but this requires [additional setup](https://developers.openai.com/codex/auth#sign-in-with-an-api-key).

## Docs

- [**Codex Documentation**](https://developers.openai.com/codex)
- [**Contributing**](./docs/contributing.md)
- [**Installing & building**](./docs/install.md)
- [**Open source fund**](./docs/open-source-fund.md)

This repository is licensed under the [Apache-2.0 License](LICENSE).
