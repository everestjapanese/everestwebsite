EVEREST JAPANESE LANGUAGE INSTITUTE — WEBSITE PACKAGE
=====================================================

FILES
- index.html: public website
- admin.html: secure admin login and dashboard
- supabase-config.js: add your Supabase project URL and anon/public key here
- supabase-setup.sql: website database tables and admin-only security policies
- supabase-webmail.sql: webmail message table and access policy
- webmail.html: in-panel email reader, sent folder, compose and reply
- supabase/functions/send-webmail-email/index.ts: secure Resend sending function
- supabase/functions/gmail-inbox-sync/index.ts: secure Gmail OAuth connection and Inbox synchronization
- assets/everest-logo.webp: the logo image you uploaded

IMPORTANT
The admin panel cannot log in or save data until you connect your own Supabase project.
Do not share your Supabase password or service_role/secret key. The website uses only the anon/public key.

SETUP IN NEPALI (सजिलो तरिका)
------------------------------
१. https://supabase.com मा गएर आफ्नो account खोल्नुहोस् र New project बनाउनुहोस्।
२. Project तयार भएपछि Project Settings > API मा जानुहोस्।
३. Project URL र anon/public key कपी गर्नुहोस्।
४. यो folder भित्रको supabase-config.js खोल्नुहोस् र:
   YOUR_SUPABASE_PROJECT_URL को ठाउँमा Project URL राख्नुहोस्।
   YOUR_SUPABASE_ANON_PUBLIC_KEY को ठाउँमा anon/public key राख्नुहोस्।
   service_role key यहाँ कहिल्यै नराख्नुहोस्।
५. Supabase को SQL Editor खोल्नुहोस्। supabase-setup.sql फाइलको सबै SQL कपी गरेर Run गर्नुहोस्।
६. Authentication > Users मा गएर Add user छान्नुहोस्। आफ्नो admin email र बलियो password बनाएर user create गर्नुहोस्।
   यही email/password बाट admin.html मा login गर्नुहोस्। Public signup खुला गर्न आवश्यक छैन।
७. Storage > New bucket मा गएर bucket name site-assets राख्नुहोस् र Public bucket ON गर्नुहोस्।
८. SQL फाइलको Storage policy हरू पनि SQL Editor बाट चलाउनुहोस् (यदि पहिलो पटकको SQL run मा bucket नबनेको भए bucket बनाएपछि पुनः चलाउन सक्नुहुन्छ)।
९. index.html, admin.html, supabase-config.js र assets folder लाई एउटै website root मा राख्नुहोस्।
१०. GitHub repository मा यी सबै फाइल upload/commit गर्नुहोस्। GitHub Pages मा site publish गर्नुहोस्।
११. आफ्नो domain/admin.html बाट login गर्नुहोस्। Admin link सार्वजनिक footer मा देखाइँदैन।

ADMIN PANEL
- Contact email, office phone, mobile, address, map and social links update गर्न सकिन्छ।
- Homepage मा भएका data-content भएका सबै text fields Admin Panel ले index.html बाट स्वतः पत्ता लगाएर editor मा थप्छ।
- मुख्य headings, paragraphs, navigation, course descriptions, pathway, process, FAQ, form labels र footer text edit गर्न सकिन्छ।
- Advanced JSON editor उपलब्ध छ।
- Header/footer logo र About section image upload गर्न सकिन्छ (site-assets bucket आवश्यक)।
- विद्यार्थी enquiry हेर्न सकिन्छ।
- Webmail panel बाट Supabase मा सुरक्षित गरिएका emails हेर्न र Resend मार्फत पठाउन सकिन्छ।
- Admin login allowlist: everestwaling@gmail.com। यही email Supabase Auth मा हुनु आवश्यक छ।

SECURITY NOTE
Public visitors can read published website content and submit enquiries.
Only everestwaling@gmail.com can update website content, read or delete enquiries, and upload, update or delete site assets.
The public site-assets bucket allows public image viewing only. Keep admin credentials private and use a strong password.


IMPORTANT MAIL NOTE
-------------------
The Webmail Inbox reads incoming messages stored in the Supabase `public.emails` table, and the Sent folder reads messages saved by the `send-webmail-email` Edge Function. In the current deployment, the institute has confirmed that real Gmail inbox messages are appearing in Webmail. Preserve the active Gmail-to-Supabase incoming-mail integration when making future changes. The Gmail sync/OAuth worker is not included among the source files in this repository, so do not assume its credentials or configuration are stored here. Keep Google OAuth client secrets, Gmail refresh tokens, Resend API keys and Supabase service-role keys in secure server-side secrets only; never add them to frontend files.

ADMIN ACCESS
------------
The current website and webmail admin allowlist uses everestwaling@gmail.com. Apply the updated SQL files in Supabase SQL Editor and redeploy the send-webmail-email Edge Function after code changes. The Edge Function requires RESEND_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY as Supabase secrets.


## Website enquiry email notifications

The public enquiry form continues to save each enquiry in the Supabase `enquiries` table. It also calls the `notify-enquiry` Supabase Edge Function, which sends a notification to `everestwaling@gmail.com` using Resend. The Resend API key is server-side only and must never be added to `index.html` or `supabase-config.js`.

## Latest database policy update

The latest `supabase-setup.sql` includes the admin-only permission required by the Admin Panel's **Delete enquiry** button. After pulling the latest repository version, run the complete updated `supabase-setup.sql` in Supabase Dashboard → SQL Editor. It safely recreates the named policies and does not delete existing enquiry records or website content.

One-time setup in the Supabase project:

1. Open **Project Settings → Edge Functions → Secrets** and add `RESEND_API_KEY` with the existing verified-domain Resend API key.
2. Deploy `supabase/functions/notify-enquiry/index.ts` as an Edge Function named **notify-enquiry**. From a local checkout with the Supabase CLI linked to this project, run: `supabase functions deploy notify-enquiry`.
3. Keep JWT verification enabled. The website invokes the function using the Supabase public anon key; no Gmail password or OAuth secret is exposed to visitors.
4. Submit one test enquiry from the public website and confirm the notification arrives at `everestwaling@gmail.com`.

If the Edge Function has not yet been deployed or the Resend secret is missing, the enquiry is still saved in Supabase; only the email notification will be unavailable until setup is complete.

## Student Success Stories

The homepage includes three optional student-story slots. They remain hidden until a quote is entered. Sign in to `admin.html`, open **Homepage Text**, and edit the fields beginning with `Stories` / `Story 1` / `Story 2` / `Story 3`. Publish only genuine student feedback with the student's permission; do not add invented names, quotes or outcomes.


## Full homepage content editing

The Admin Panel's **Homepage Text** editor discovers every homepage element marked with `data-content` in `index.html` and creates an editable field automatically. This includes headings, paragraphs, course/pathway/process cards, FAQ text, navigation labels, form labels/placeholders/options, footer labels, student stories, image alt text, selected link destinations, and the Google Maps embed URL. Use the **Find any website content** search field to locate a value, edit it, then click **Save website information**. Keep HTML markup in rich-text fields such as the hero title and office-hours HTML only when you understand the markup.

The **Contact & Links** step remains the place to change official email, phone numbers, address, map link and social media URLs. The **Images & Logo** step is used to upload the logo, homepage hero image and About image. Uploaded images require the public Supabase Storage bucket `site-assets`.

## Gmail Inbox API integration

The repository now includes a Gmail API OAuth and Inbox sync Edge Function.

### One-time Google Cloud setup

1. In Google Cloud Console, create/select a project and enable **Gmail API**.
2. Configure the OAuth consent screen. Add `everestwaling@gmail.com` as a test user if the app is in Testing mode.
3. Create an OAuth Client ID with application type **Web application**.
4. Add this exact Authorized redirect URI:
   `https://uoqazzvmkorimnqrsxrh.supabase.co/functions/v1/gmail-inbox-sync?mode=callback`
5. Copy the OAuth Client ID and Client Secret. Do not put either value in website files or GitHub.

### Supabase setup

1. Run the complete updated `supabase-webmail.sql` in Supabase Dashboard → SQL Editor. It adds a unique Gmail message ID and server-only OAuth token/state tables. It does not delete existing mail.
2. In Supabase Dashboard → Edge Functions → Secrets, set:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_REDIRECT_URI` = the exact redirect URI above
   - Existing `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`
3. Deploy the function with JWT verification disabled because Google's OAuth callback is a browser redirect:
   `supabase functions deploy gmail-inbox-sync --no-verify-jwt`
   The function independently verifies the signed-in Everest admin account for every Inbox sync request. Never expose the service-role key.
4. Open `https://everestjapanese.com.np/webmail.html`, sign in as `everestwaling@gmail.com`, and select **Connect Gmail**. Approve read-only Gmail access for that same Google account.
5. Return to Webmail. Inbox sync runs when Webmail is opened and repeats every 3 minutes while the Webmail page remains open. **Sync Gmail now** runs an immediate sync. This browser-open polling does not run while the Webmail page is closed; scheduled background sync requires a separately configured Supabase Cron/Vault job.

### Scope and safety

- OAuth requests read-only Gmail access (`gmail.readonly`); this integration cannot send, delete, or modify Gmail messages.
- Only `everestwaling@gmail.com` can trigger synchronization.
- Refresh tokens and OAuth state are stored in RLS-protected tables with no anon/authenticated table grants; only the Edge Function service role accesses them.
- Inbox rows are deduplicated by Gmail message ID. Existing Resend Sent mail remains unchanged.
- If Google shows an unverified-app warning while the OAuth app is in Testing mode, continue only if you recognize the app and the Google account is the institute's authorized account.
