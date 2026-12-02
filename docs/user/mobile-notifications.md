# Mobile notifications

Get push alerts, Live Activities, and home-screen widgets on iOS and Android when agents finish, fail, or need your approval or input.

## Prerequisites

- Sign in to **T3 Connect** on both your phone and host machine (direct/Tailscale connections alone do not deliver background push notifications).
- Enable **Publish agent activity** in **Settings → Sharing & access** on the host.
- Enable **Device Notifications** in **Settings → Notifications** on mobile (Android requires Android 7.0+ and Google Play services).

## Live updates and widgets

- **Live progress**: Enable **Live Activity Updates** (iOS), **Agent Live Updates** (Android 16+, check **Live Update Settings** if missing), or **Ongoing Agent Activity** (older Android). Finished results stay visible for up to 15 minutes.
- **Silent live updates (Android 8+)**: Keep **Ongoing agent activity** on and disable **Agent alerts** in Android system notification settings.
- **iOS widget**: Add the **Agent Activity** widget to your Home Screen or Lock Screen (refreshes when you open T3; marks unfinished work stale after 10 minutes).

## Skip alerts for results you already read

By default your phone alerts as soon as a thread finishes or fails. To give yourself time to read the result at your computer first, set **Alert phones about unread results** in **Settings → Notifications** on your phone (shown when device notifications or live updates are on), or **Settings → General → Notifications** on desktop and web, to 1, 2, 5, or 10 minutes; 2 minutes is a good start.

- Reading, settling, or snoozing the thread on any device skips the alert. Leaving a thread open on screen is not enough: T3 Code also looks for mouse or keyboard input after the result arrives.
- A result that stays unread alerts your phone when the time is up. If nobody has used T3 Code within that time, it alerts right away.
- Approvals and questions always alert right away.
- The live card shows **Working** during the wait. If you read the result first, its row goes away instead of changing to **Done**.

The setting applies to each environment and every phone connected to it.

## Notes

- Ordinary alerts are muted while the mobile app is in the foreground. To also skip alerts for threads you read on another device, see [Skip alerts for results you already read](#skip-alerts-for-results-you-already-read).
- Force-stopping T3 Code in Android system Settings pauses push delivery until you reopen the app.
