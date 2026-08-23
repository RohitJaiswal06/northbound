# Northbound — Vercel-ready full-stack travel booking site

This package is structured for Vercel with:
- Static frontend under `public/`
- Express API exported as a Vercel Node Function under `api/index.js`
- `vercel.json` routing API calls to the function
- Supabase database integration
- Razorpay payment-link creation + webhook endpoint

Vercel supports Express applications and Node.js serverless functions. See the official Express-on-Vercel documentation:
https://vercel.com/kb/express

## Deploy

### Option A — Vercel dashboard
1. Put this folder in a GitHub repository.
2. Import the repository in Vercel.
3. Vercel detects the project and deploys it.
4. Add these environment variables in Vercel Project Settings:
   - SUPABASE_URL
   - SUPABASE_SERVICE_ROLE_KEY
   - RAZORPAY_KEY_ID
   - RAZORPAY_KEY_SECRET
   - PUBLIC_BASE_URL (your Vercel URL)
   - WHATSAPP_NUMBER

### Option B — Vercel CLI
```bash
npm install
npm install -g vercel
vercel
```

For local Vercel emulation:
```bash
vercel dev
```

## Database
Run `schema.sql` in Supabase SQL Editor before using the booking form.

## Payments
Use Razorpay TEST credentials first. Configure the webhook:
`https://YOUR-DOMAIN.vercel.app/api/razorpay/webhook`

Do not commit `.env` or secrets. `.env.example` is only a template.

## Important
The supplied photos and contact information are demo content. Replace them before production.
