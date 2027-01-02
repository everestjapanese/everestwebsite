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
