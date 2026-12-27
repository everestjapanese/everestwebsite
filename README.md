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
११. वेबसाइटको तल Admin link वा आफ्नो domain/admin.html बाट login गर्नुहोस्।

ADMIN PANEL
- Contact email, office phone, mobile, address update गर्न सकिन्छ।
- मुख्य website headings र description update गर्न सकिन्छ।
- Advanced JSON editor मा थप website text keys राख्न सकिन्छ।
- नयाँ logo upload गर्न सकिन्छ (site-assets bucket आवश्यक)।
- विद्यार्थी enquiry हेर्न सकिन्छ।
- Admin account Supabase Authentication बाट बनाइन्छ; यस वेबसाइटमा default username/password राखिएको छैन।

EDITABLE CONTENT KEYS
hero_eyebrow, hero_description, about_heading, about_description,
courses_heading, cta_heading, contact_heading, email, phone1, phone2,
address, logo_url

SECURITY NOTE
RLS policies allow public visitors to submit enquiries and read the published website content.
Only authenticated users can update website content and read enquiries. For a single-owner
website this is a practical starting point. Keep admin credentials private and use a strong password.


IMPORTANT MAIL NOTE
-------------------
Cloudflare Email Routing forwards incoming mail to everestwaling@gmail.com. The built-in webmail page currently displays messages stored in the Supabase emails table and sends through the Resend Edge Function. Forwarded Gmail inbox messages are NOT automatically synchronized into that table. To read all incoming Gmail messages inside this website panel, configure Google Gmail API OAuth and a secure Gmail sync service. Do not put Google client secrets or Resend/Supabase service-role keys in frontend files.

ADMIN ACCESS
------------
The current website and webmail admin allowlist uses everestwaling@gmail.com. Apply the updated SQL files in Supabase SQL Editor and redeploy the send-webmail-email Edge Function after code changes. The Edge Function requires RESEND_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY as Supabase secrets.
