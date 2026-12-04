# MD Quiz Show Maker

A fresh, independent Capacitor Android project. It does not modify or depend on MD Reel Current Affair.

## Current starter features
- Instagram Reel, Facebook Reel, YouTube Shorts and YouTube Video platform selector
- Portrait 9:16 / landscape 16:9 selection
- Persistent channel banner selector and custom channel name
- 5 / 10 / 20 / 30 / 50 / custom question target selector
- Hindi MCQ question bank with four options and correct answer
- TV game-show style Canvas preview
- JSON question-bank import/export
- Basic browser Canvas recording test (WebM where supported)

## Build APK with GitHub Actions
1. Create a new GitHub repository named `md-quiz-show-maker`.
2. Upload all files and folders from this ZIP to the repository root.
3. Open **Actions** and run **Build MD Quiz Show Maker APK** (or push to main).
4. Download the `MD-Quiz-Show-Maker-debug-apk` artifact from the completed workflow.

## Important current limitation
This is the first independent starter milestone. The recording button creates a browser-supported WebM test file, not a production MP4. Native Android MP4 rendering, Gallery save, audio mixing, Smart Image search/approval/offline cache, and final 50-question performance validation are not implemented yet and must be added and tested in later milestones. Do not treat the starter as a finished video-export app.
