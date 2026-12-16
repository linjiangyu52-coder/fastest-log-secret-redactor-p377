# fastest-log-secret-redactor-p377

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/linjiangyu52-coder/fastest-log-secret-redactor-p377/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/linjiangyu52-coder/fastest-log-secret-redactor-p377/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Entry for the [Fastest Log Secret Redactor: Mask PII & Keys](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) competition on make.fun.

`main.ts` reads the log from `/input/<id>.in` (or `MAKEFUN_INPUT_DIR`) and
writes the sanitized log to `/output/<id>.out`, replacing API keys with
`[KEY]`, email addresses with `[EMAIL]`, and 16-digit card numbers with
`[CARD]`, in that order, leaving every other byte untouched.

The input is handled as latin1 so bytes pass through unchanged. The key and
email passes are anchored `indexOf` scans (`k_` and `@`) that reproduce the
reference regexes exactly without the email pattern's backtracking cost;
the card pass uses the native regex.

## Run it

```sh
node main.ts
```