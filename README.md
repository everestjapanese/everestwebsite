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
Only everestwaling@gmail.com can update website content, read enquiries, and upload or update site assets.
The public site-assets bucket allows public image viewing only. Keep admin credentials private and use a strong password.


IMPORTANT MAIL NOTE
-------------------
Cloudflare Email Routing forwards incoming mail to everestwaling@gmail.com. The built-in webmail page currently displays messages stored in the Supabase emails table and sends through the Resend Edge Function. Forwarded Gmail inbox messages are NOT automatically synchronized into that table. To read all incoming Gmail messages inside this website panel, configure Google Gmail API OAuth and a secure Gmail sync service. Do not put Google client secrets or Resend/Supabase service-role keys in frontend files.

ADMIN ACCESS
------------
The current website and webmail admin allowlist uses everestwaling@gmail.com. Apply the updated SQL files in Supabase SQL Editor and redeploy the send-webmail-email Edge Function after code changes. The Edge Function requires RESEND_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY as Supabase secrets.
