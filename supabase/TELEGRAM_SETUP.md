# Подключение Telegram-бота CRYPTOCHAIN

Код бота и авторизации уже находится в проекте и Edge Functions уже развёрнуты.

## 1. Создать бота
1. Открой [@BotFather](https://t.me/BotFather).
2. Отправь команду `/newbot` и выполни шаги создания.
3. Сохрани выданный Bot Token в надёжном месте. Не публикуй его в GitHub и не отправляй в чат.

## 2. Добавить секреты в Supabase
Открой Supabase Dashboard проекта **Crypto** → **Edge Functions** → **Secrets** и добавь:

- `TELEGRAM_BOT_TOKEN` — токен от BotFather.
- `TELEGRAM_BOT_USERNAME` — username бота без символа `@`.
- `TELEGRAM_WEBHOOK_SECRET` — придуманный случайный секрет из букв, цифр, `_` и `-` (не менее 32 символов).

Не добавляй эти значения в файлы репозитория.

## 3. Подключить webhook
После сохранения секретов открой в браузере адрес ниже, заменив значения в угловых скобках своими. Токен и webhook-секрет вводятся только в адресную строку браузера, не в публичный код:

```
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https%3A%2F%2Frctjqusofjulzvfarnpg.supabase.co%2Ffunctions%2Fv1%2Ftelegram-bot&secret_token=<TELEGRAM_WEBHOOK_SECRET>
```

В ответ Telegram должен вернуть `"ok": true`.

## 4. Проверка
Открой CRYPTOCHAIN → **АККАУНТ** → **Войти через Telegram** → **Открыть Telegram** → нажми START. Вернись в игру: вход должен завершиться автоматически.

Вход создаёт игровой аккаунт по Telegram ID. Игровые сохранения пока остаются в текущем локальном хранилище браузера и не синхронизируются между устройствами.
