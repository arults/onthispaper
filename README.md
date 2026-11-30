# On This Paper

If it isn't on this paper, the answer is Not on this paper.

You type or paste the words already printed on a paper in your hand. This reader may only return exact lines from that paper, or **Not on this paper.** A line the model invents is refused. A person can check what a paper still requires without silently sending those words away, and can see where the words went. The cite gate refuses any model line not already on the paper.

The live site uses [Firebase AI Logic](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started) Hybrid Inference. When Gemini Nano 4 is available in Chrome, the paper is read on this device. When it is not, the paper stays in the browser until you press **Send to the cloud.** There is no silent `PREFER_ON_DEVICE` fallback.

The path badge is the SDK `inferenceSource`. Official Firebase JS SDK values are `on_device` and `in_cloud` (not only the uppercase enum names). The app only claims a path when that field is present. After a successful observed call, the page also shows the exact token, for example `Firebase Hybrid Inference source: in_cloud`.

On 30 November 2026, about 15:08 Asia/Hong_Kong, the live page quoted `in_cloud`. That field was independently confirmed on the live page at 15:49–15:50 Asia/Hong_Kong the same day, after App Check enforcement for Firebase AI Logic only was reported on at 15:46:55 Asia/Hong_Kong, with billing still off. On-device inference was unavailable in the box Chrome because of enterprise policy. This project does not claim an `on_device` result unless the live page quotes that field.

## Public site

- https://onthispaper.vercel.app/
- Also: https://onthispaper-eden-0d67.vercel.app/
- Auth is off. This is a sample Harbour Ferry ticket, not a live booking.

## Demo

The official demonstration is this public YouTube video (54 seconds, English):

https://www.youtube.com/watch?v=hqXLSV2OgYA

That is the demo to use. The short preview-reader clip at https://onthispaper.vercel.app/demo.mp4 is not the official demo.

## Try it

1. Open https://onthispaper.vercel.app/
2. Click **When does boarding close?**
3. Press **Send to the cloud** if asked.
4. Expect the exact paper line **Boarding closes 10 minutes before departure.** When the SDK returns `in_cloud`, the badge should say **Read in the cloud** and show `Firebase Hybrid Inference source: in_cloud`.
5. Then click **What time does it leave?** and expect **Not on this paper.**

On-device Chrome needs Desktop 139+ and the flag `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`. If Nano is not available, the paper is not sent until you press Send.

## Firebase AI Logic

Firebase AI Logic is imported and actually called at runtime in `src/hybrid.mjs` (`getAI`, `getGenerativeModel`, `generateContent`). That module is bundled for the site as `site/hybrid.bundle.js`. Cloud calls use `GoogleAIBackend` and `gemini-3.5-flash-lite` on the Gemini Developer API, on the no-cost Spark plan — not Vertex, and not Blaze. Do not enable Blaze.

App Check is required and initialized for those calls with `ReCaptchaEnterpriseProvider` on the hosted site. Billing is off / Spark. App Check enforcement for Firebase AI Logic only was reported on at 15:46:55 Asia/Hong_Kong on 30 November 2026; that console state was not independently re-checked here in the Firebase console.

## #BuildHybridAI

Built for the [Web (Chrome)](https://firebasehybridaihackathon.devpost.com/) platform. Official close: 1 December 2026, 06:00 Asia/Hong_Kong.

## Tests

```bash
npm test
npm run build
```

34 tests cover the cite gate, the preview reader, fail-closed path rules, SDK `inferenceSource` values (`on_device` and `in_cloud`), and that the hybrid module imports and calls Firebase AI Logic in source.

## License

Apache License 2.0. © 2026 Arul Thiyagarajan Saravanan.
