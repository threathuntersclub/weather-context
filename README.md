# weather-context

A Claude Code theme that follows how full the session's context window is.

| Context used | Weather | Look |
| --- | --- | --- |
| under 60% | ☀️ Sunny | blue sky, a big sun with slowly turning rays, drifting white clouds (a sunset in dark mode) |
| 60% to 90% | ☁️ Cloudy | grey sky, big clouds drifting over a dim sun |
| over 90% | 🌧️ Rainy | heavy dark clouds and three layers of falling rain |

Usage is checked at session start, after every tool call, after every turn and after compaction, so compacting brings the sun back.
The status line always shows the current weather and percentage. The desktop and mobile apps draw the colors and the animated backdrop, in light and dark mode; the terminal shows the status line only.
Sound (a soft hush for cloudy, rain for rainy) plays only after you press the speaker in the session's title bar.

To preview a look, set `forced` in `hooks/register.tsx` to `'sunny'`, `'cloudy'` or `'rainy'`; leave it `undefined` to follow context usage.
Change `CLOUDY_AT` and `RAINY_ABOVE` there to move the thresholds.
