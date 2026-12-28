# FocusPilot deploy

1. Extract ZIP and open `focuspilot-2027` in VS Code.
2. Run `npm install` then `npm run build` and `npm run dev`.
3. Test `/#/` and `/#/admin`.
4. Push **project contents** to the root of your GitHub repository. Do not commit `node_modules` or `dist`.
5. Settings > Pages > Source: GitHub Actions; inspect Actions deployment workflow.
6. Published HTTPS site: Chrome menu > Add to Home screen / Install app.
7. Existing StudyOS data is tied to prior site origin. Export JSON from old app first, restore in new app if site URL changes.

Security: `/admin` is not a secret. No secure login exists in this static edition.
