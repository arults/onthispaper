# On This Paper

If it isn't on this paper, the answer is Not on this paper.

You type or paste the words already printed on a paper in your hand. This reader may only return exact lines from that paper, or **Not on this paper.** A line the model invents is refused.

When a real Firebase project is connected, the read uses [Firebase AI Logic](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started) Hybrid Inference. If Gemini Nano 4 is available in Chrome, the paper is read on this device. If it is not, the paper is not sent to the cloud until you press **Send to the cloud.** The path badge is the SDK's `inferenceSource`, not a claim the model makes about itself.

## Public site

- Preview: https://onthispaper.vercel.app/
- This is a sample Harbour Ferry ticket, not a live booking.

## Honesty about this slice

A real Firebase project has not been connected yet. The live preview uses a deterministic in-browser reader that only repeats exact lines already on the paper. It is labeled **Preview reader — Firebase Hybrid Inference is not connected.** That preview is not a Hybrid Inference call, and this project is not an official #BuildHybridAI submission until a real call exists and a public YouTube demo is added.

The source in `src/hybrid.mjs` imports and calls `getGenerativeModel` from `firebase/ai` with `InferenceMode.ONLY_ON_DEVICE` or `InferenceMode.ONLY_IN_CLOUD`. That path stays closed until a real Spark-plan Firebase config and App Check are provided. Do not invent a project, API key, or App Check token.

## #BuildHybridAI

Built for the [Web (Chrome)](https://firebasehybridaihackathon.devpost.com/) platform: Gemini Nano 4 on-device via Firebase AI Logic, with a consented Gemini Developer API cloud fallback on the no-cost Spark plan. App Check is required. Official close: 1 December 2026, 06:00 Asia/Hong_Kong.

## Tests

```bash
npm test
npm run build
```

19 tests cover the cite gate, the preview reader, fail-closed path rules, and that the hybrid module imports and calls Firebase AI Logic in source without running a fake call.

## License

Apache License 2.0. © 2026 Arul Thiyagarajan Saravanan.
