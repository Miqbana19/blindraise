# BlindRaise — Private Fundraising for Flap Token Launches

**BNB Chain Privacy Hackathon · Flap track ("Privacy-Powered Token Launches")**

BlindRaise makes token-launch fundraising private in three steps:

1. **Contribute blind** — each contribution is sealed with a salted SHA-256 commitment. The public sees only a progress band (25/50/75/100%) and contributor count, never who gave how much.
2. **Launch at threshold** — when the target is reached, the raise is marked launch-ready for a Flap Launcher on BNB Chain.
3. **Automatic refund on failure** — if the deadline passes below target, every contributor is refunded; a one-time code proves the amount against its commitment.

## Who sees what
|  | Public | Contributor | Creator |
|---|---|---|---|
| Individual amount | Hidden | Own only | Hidden |
| Progress | Band only | Band | Band |
| Refund | Status | Code + amount | — |

## Honest demo boundary
**DEMO — testnet model, no real funds, no real launch.** This build models the privacy flow locally. Production path: Flap Pool Launch Portal / Launcher on BNB testnet with shielded contributions; mainnet factories must be audited and enabled by Flap before any real launch.

## Run
```bash
npm start   # app on :3000
npm test    # 8/8 checks
```
