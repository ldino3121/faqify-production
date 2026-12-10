# Paddle live API key rotation
This branch is not production activation. Never put key values in Git or logs.

## Setup
1. Create a new live Paddle API key with Rotatable enabled, 90-day expiry, transaction read/write, notification read, customer portal session write (same scopes as current backend). Set PADDLE_LIVE_API_KEY in FAQify production Supabase; verify checkout opens before revoking any replaced key.
2. Create a project-scoped Supabase management token limited to edge_functions_secrets_write, for FAQify only. Track token expiry separately. Set PADDLE_ROTATION_MANAGEMENT_TOKEN as an Edge Function secret.
3. Generate a high-entropy random trigger secret (at least 32 characters). Store as PADDLE_ROTATION_TRIGGER in Supabase and in GitHub environment paddle-rotation. Restrict environment to main. No service role credentials in GitHub.
4. Deploy rotate-paddle-key with index.ts and rotation.mjs; disable gateway JWT verification only for this function, which checks the dedicated trigger itself. Verify an unauthenticated POST is denied and a correctly authenticated check reports not_due. Merge workflow only after these steps and verify the scheduled run.
5. Rehearse due rotation on a separate sandbox project first with sandbox-specific host/project/secret; never change the production constants just to run a test. Monitor failed GitHub workflow notifications and Paddle key-expiring alerts. A 30-day lead time allows recovery; new keys expire in 90 days and old secrets retain a 24-hour grace after activation.
6. If a save fails, do not activate the new secret. If persistence succeeded but verification failed, inspect the provider status and the deployed secret before retrying. Never revoke the prior key until checkout and rotation verification pass. Scope the management token narrowly; if it expires, replace before expiry.

## Payment acceptance
FAQify: isolated sandbox project with real Paddle sandbox catalog, checkout, and signed webhook; confirm +100 and +500 credits, exactly-once grant, canceled/failed payments grant nothing, billing history and receipt. Existing preview disables purchases and must not be reconfigured against live data.
Guidewise: isolated staging WooCommerce clone with Razorpay test keys, test webhook, mail sandbox, test downloadable product; verify captured payment, completed order, receipt, authenticated purchase retrieval, protected downloads, and failed payment denies access. Never change live credentials to test keys.
