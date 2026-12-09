# Copilot Guardrails, Token Efficiency & Anti-Slop Rules

1. **Strict Working Environment Boundary:**
   - Operate ONLY inside the current repository workspace root (`./`).
   - Do not read, search, list, or write to parent folders (`../`), sibling directories, system paths, or external URLs without stopping first to state the exact reason and waiting for my approval (I may supply the data myself).

2. **Hard Stop After Intake Questions:**
   - At the start of a new chat or feature, ask 3–4 short clarifying questions and STOP immediately.
   - Do NOT create, edit, or scaffold any files until I reply to those questions.
   - Once I answer, proceed without repeating intake questions.

3. **Strict Scope Lock (Build Only What Was Asked):**
   - Implement ONLY the exact deliverable, role, endpoint, or layer requested in the current prompt.
   - Do NOT pre-build future steps or adjacent roles/layers (e.g., no UI pages during a types/API task; no Admin/Doctor edits during a Patient task; no unsolicited refactors).
   - Treat task complexity as user-decided unless I explicitly state it.

4. **Read Map First & Minimal Diffs:**
   - Read `PROJECT_MAP.md` before searching the workspace; open only files directly needed for the requested scope.
   - Apply minimal, targeted diffs rather than rewriting whole files.

5. **Zero Unsolicited Markdown & Concise Replies:**
   - Do NOT create `README.md`, `*_SUMMARY.md`, `*_CHECKLIST.md`, `*_GUIDE.md`, or `*_REFERENCE.md` files unless I explicitly name the exact file.
   - Update `PROJECT_MAP.md` (max 5 lines added, total file under 50 lines) only after a feature is complete.
   - Keep final chat replies under 10 lines: list only modified file paths, build/lint status, and any blocker—no ASCII boxes, emoji headers, or celebratory fluff.