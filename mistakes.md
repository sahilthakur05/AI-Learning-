# Mistakes & Lessons Learned

## 1. Missing dotenv import
**Mistake:** `index.js` had no code to load the `.env` file, so environment variables were never read.  
**Fix:** Added `import dotenv from "dotenv"` and `dotenv.config()` at the top of `index.js`.

---

## 2. Wrong environment variable name
**Mistake:** `.env` had `MISTRALAI_API_KEY` but LangChain's MistralAI expects `MISTRAL_API_KEY` (no "AI").  
**Fix:** Renamed the variable in both `.env` and `index.js` to `MISTRAL_API_KEY`.

---

## 3. Missing `"type": "module"` in package.json
**Mistake:** `package.json` did not have `"type": "module"`, causing Node.js to show a performance warning when running ES module syntax (`import/export`).  
**Fix:** Added `"type": "module"` to `package.json`.

---

## 4. Mistral API requires billing (not truly free)
**Mistake:** Assumed Mistral API is free to use. The chat website is free but the API requires billing/credits configured on the account.  
**Fix:** Switched to Groq API which is completely free with no card required.

---

## 5. Wrong/outdated Groq model names
**Mistake:** Used model names that were either decommissioned or not available:
- `llama-3.1-8b-instant` → not found
- `llama3-8b-8192` → decommissioned
- `llama-3.3-70b-versatile` → not found for this key

**Fix:** Checked available models using the Groq API and used `qwen/qwen3.8-27b` which is active.

---

## 6. Git commit attributed to wrong account
**Mistake:** Global git config was set to `sahilthakur05stacx`, so the first commit to the `sahilthakur05` repo was attributed to the wrong account.  
**Fix:** Set a local git config inside the project folder (does not affect other repos):
```bash
git config user.name "sahilthakur05"
git config user.email "sahil@stacx24.com"
```
Then amended the commit and force pushed to fix the author.

---

## Key Takeaways
- Always import and configure `dotenv` before using `process.env`
- Match env variable names exactly between `.env` and your code
- Always add `"type": "module"` in `package.json` when using ES module syntax
- Check available models from the API before hardcoding model names
- Set local git config per repo when using multiple GitHub accounts
