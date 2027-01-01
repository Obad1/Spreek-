# 00D pilot media review

| Asset | Script or purpose | Provenance and review |
| --- | --- | --- |
| melk.mp4 and melk.nl.vtt | Three-second illustrated clip introducing “Melk.” before the article clip. | Reuses the milk picture and bundled draft pronunciation. Teacher approval pending. |
| plural.mp4 and request.mp4, with Dutch captions | “Eén brood. Twee broden.” and “Mag ik wat melk, alstublieft?” in separate five-second clips. | Reuses the loaf and carton illustrations. Draft Dutch synthesis uses the same engine. Teacher approval pending. |
| de-melk.mp4 and de-melk.webm | Six-second illustrated lesson. Two readings of “De melk.” | Reuses Spreek’s original generated carton illustration. Dutch draft synthesis by eSpeak NG 1.0.2 using voice `nl` and speed 135. No learner audio, music, third-party presenter footage or lip-sync. Teacher approval pending. |
| de-melk.nl.vtt | Dutch captions at 0.5 s and 3.4 s. | Captions correspond to the two audio plays. The page also exposes the Dutch phrase and English explanation as text. |
| de-melk.mp3 | “De melk.” For reference comparison next to the local voice recorder. | Same draft speech engine. |
| water.mp3, melk.mp3, brood.mp3, vis.mp3 | Four single-word demonstrations. | Same draft speech engine. Each asset is independent so a learner can repeat one word at a time. |

The production build hashes and precaches these assets and serves cached byte ranges to the video and audio players. On audio error, the lesson can fall back to a Dutch device voice or readable text. Text-only and spoken practice never share assessment credit.

Replace the provisional clips with an NT2-approved Dutch performance after reviewing article stress, the vowel in *melk*, and ending consonants. Keep the same logical asset IDs and publish a new build manifest. The [release instructions](release-instructions.md) cover the presenter experiment separately.

The four first-food examples also show an in-app illustrated person. Its approximate mouth poses follow the existing audio timeline at normal and slow speed. The face returns to rest at the end, on cancel or on navigation. The Dutch text stays visible and reduced-motion users get a static portrait. This uses CSS and draft timing cues. No new video was generated. The cues and recordings still require Dutch review before they can be used as articulation guidance.
