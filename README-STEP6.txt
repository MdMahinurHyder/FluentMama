FLUENTMAMA - STEP 6 (AI Coach fixes + no duplicate mistakes)

1) Copy the "frontend" folder over your own frontend folder (replace files when asked). No new packages are needed.

2) RUN THE DATABASE UPDATE AGAIN (important, safe to repeat)
   Supabase -> SQL Editor -> New query -> paste ALL of supabase/schema.sql -> Run.
   The new part at the bottom merges the duplicate mistakes you already have and stops new duplicates.

3) Stop the server (Ctrl+C) and run:  npm run dev

What changed
1. Every message is checked by a separate strict proofreader in all modes (Ask, Role-play, Speak).
   - With an AI key: the AI proofreads, and LanguageTool (free) gives a second opinion if the AI finds nothing.
   - Without a key: LanguageTool checks grammar, spelling and capital letters.
   - Corrections appear under YOUR message with the full corrected sentence and the reason, and go to Mistakes.
2. Better voice: picks the most natural voice on your device. Open "Voice settings" to choose a voice and speed.
   Microsoft Edge has natural free voices (names with "Natural"). Optional: AI_TTS_ENABLED=true in .env.local
   uses a paid, studio-quality voice service (see .env.local.example).
3. Conversations are saved per mode and stay when you change pages or refresh. "New chat" clears the current one.
4. Mistakes are saved once. Repeating a mistake only raises its counter ("Made 3 times").
