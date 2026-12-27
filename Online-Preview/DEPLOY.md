# Budget Planner deployment guide

Use one private source repository and three Vercel projects with separate HTTPS origins. Only deploy the selected dist folder. The root index.html remains a local development copy. Installable builds come from the commands below.

## Build

Install Node.js 22 with npm. From the extracted source directory run

    npm ci
    npm run build:demo
    npm run build:buyer
    npm run build:online
    npm test

Tests require a local Google Chrome installation. They launch isolated headless sessions and regenerate dist. No production credentials are needed for tests. The Online build without variables is a configuration preview. Production Vercel builds require both variables below. Build outputs are static sites. To preview one locally run, for example, npx serve dist/buyer and open the localhost URL.

| Edition | Command | Output | Vercel file |
| --- | --- | --- | --- |
| Free Demo | npm run build:demo | dist/demo | vercel.demo.json |
| Buyer | npm run build:buyer | dist/buyer | vercel.buyer.json |
| Online | npm run build:online | dist/online | vercel.online.json |

Demo has optional sample records under Settings → Load sample data, a limit of ten custom entries and disabled file backups, logo uploads and locks. Client-side demo restrictions are for product preview only. Buyer has no login or network database. It keeps the original bg-planner-v1 storage key. Existing data stays available on the same browser profile and origin. For a new origin export a backup first and restore it through Settings. New planners open with zero balances. Existing records are preserved. Anyone with the Buyer URL can use it. Distribute its ZIP privately or control access at the hosting layer if necessary.

## Online database and sign-in

1. Create a dedicated Supabase project. Run database.sql once in the SQL editor. It creates one row per user, enables row-level security and grants only authenticated owner access. Do not disable RLS.
2. Enable email authentication and new signups. Set the site URL to the Online origin. In Authentication → Email Templates, configure the Magic Link template to include {{ .Token }} as a visible code. Configure the confirmation template similarly if used. Configure production SMTP, sending limits and monitoring before accepting customers.
3. In the Online Vercel project add SUPABASE_URL (https://PROJECTREF.supabase.co, no trailing slash) and SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) to each deploying environment. The browser receives both. Never supply a secret or service-role key. Use a separate Supabase project for test deployments.
4. Local PowerShell example before building

       $env:SUPABASE_URL = 'https://PROJECTREF.supabase.co'
       $env:SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_REPLACE_ME'
       npm run build:online

5. Enter an email address and verify the received code. First login and first database load require internet. A previously loaded session can continue offline subject to browser storage and session availability. Settings → Edition & account shows sync state, Sync now and Sign out.

The online planner stores a full snapshot per user locally and in Supabase. An optional planner PIN encrypts that snapshot before synchronization. Without a PIN the application stores readable JSON. Backups are always unencrypted. Device unlock requires compatible WebAuthn PRF support. Keep a strong PIN and a private recovery backup. Do not rely on device unlock transferring between devices.

Edits are saved locally, then uploaded after a short delay. The open app checks for changes on reconnect and every 45 seconds while visible. It compares revision IDs on updates. If both copies changed, choose one to replace the other. There is no field-level merge. Close the conflict dialog to back up the local copy first. Wait for Synced before switching devices. Pending changes can remain locally on sign-out after confirmation. Reset replaces the online planner with an empty copy on the next successful sync. It does not delete the authentication account or files previously downloaded. Browser quotas can be smaller than the server's 8 MiB row limit. Back up regularly.

## Vercel

Install the Vercel CLI, authenticate with vercel login and create three separate projects in the same team. Use Other as the framework, Node 22, and the repository root as the working directory. Set the environment variables above on the Online project. Run from the source directory with the real team and project IDs. No shared .vercel link is required.

    $env:VERCEL_ORG_ID = 'team_REPLACE'
    $env:VERCEL_PROJECT_ID = 'prj_DEMO'
    vercel deploy --local-config vercel.demo.json --prod
    $env:VERCEL_PROJECT_ID = 'prj_BUYER'
    vercel deploy --local-config vercel.buyer.json --prod
    $env:VERCEL_PROJECT_ID = 'prj_ONLINE'
    vercel deploy --local-config vercel.online.json --prod

For Git-based deployments use a separate release branch per edition with its matching configuration copied to vercel.json at the repository root. Keep the same source changes on each branch. Rebuild after changing environment variables. Never publish the repository root as the static output.

## Installation and release checks

Open each deployed origin online first, then use Settings → Install app. Supported browsers offer an install prompt or instructions. In Chrome on Android use Install app or Add to Home screen. On iOS use Safari → Share → Add to Home Screen and enable Open as Web App where offered. On Windows use Chrome or Edge's install menu. On macOS use Chrome's install menu or Safari → File → Add to Dock on supported versions. Launch the installed app online once, then test airplane mode and reopening. Separate browser profiles and standalone apps can have separate storage. Local file URLs cannot install service workers.

The worker caches only listed static assets with a build-specific cache name. Authentication and database requests bypass the cache. Close all windows for an edition and reopen online to activate updates. Use stable domains to preserve origin-bound local data and passkeys.

Before release verify two real email accounts cannot access each other's records, anonymous requests cannot read rows, and two devices on one account sync correctly. Exercise conflict resolution, offline edits, PIN unlock, logo upload, backup/restore and reset using disposable test data. Confirm installation and update behavior on each target OS. Automated Chrome tests simulate the auth and database endpoints and cannot validate provider configuration, email delivery or native installation.

References
- [Supabase email OTP](https://supabase.com/docs/guides/auth/auth-email-passwordless)
- [Row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json)
- [PWA installation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## Direct browser files

Run npm run build:portable to create portable/demo/index.html, portable/buyer/index.html and portable/online/index.html. Each file includes artwork, styles and scripts. Double-click the desired file in a desktop browser. The Online preview uses separate local storage and does not sign in or sync. For hosted PWAs use the corresponding dist folder generated by the regular build commands. Moving a local HTML file can change its storage location. Export existing records from the original file before switching.


