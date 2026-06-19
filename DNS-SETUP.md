# DNS Configuration for globalservicex.in

## Why Emails Go to Spam

Without these DNS records, Gmail/Yahoo see your emails as **unauthenticated** and route them to spam. This is the #1 cause of spam folder delivery.

## Step 1: Add SPF Record

Go to your domain registrar (GoDaddy/Namecheap/Cloudflare) and add this TXT record:

```
Type:    TXT
Host:    @
Value:   v=spf1 include:amazonses.com ~all
TTL:     3600
```

## Step 2: Add DKIM Record

Go to **Resend Dashboard → Domains → globalservicex.in → DNS Records**

Resend will show you DKIM records to add. Copy them exactly. They look like:

```
Type:    TXT
Host:    resend._domainkey
Value:   p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC...
TTL:     3600
```

## Step 3: Add DMARC Record

```
Type:    TXT
Host:    _dmarc
Value:   v=DMARC1; p=none; rua=mailto:dmarc@globalservicex.in
TTL:     3600
```

## Step 4: Add Return-Path (CNAME)

```
Type:    CNAME
Host:    bounce
Value:    feedback-smtp.us-east-1.amazonses.com
TTL:     3600
```

## Step 5: Verify in Resend

1. Go to https://resend.com/domains
2. Click on `globalservicex.in`
3. Click "Verify DNS Records"
4. Wait 5-15 minutes for propagation

## Step 6: Check Your Records

Use this command to verify DNS is set up:

```bash
nslookup -type=TXT globalservicex.in
nslookup -type=TXT _dmarc.globalservicex.in
```

## Gmail-Specific Fixes

After DNS is set up, if emails still go to spam:

1. **Ask recipients to mark as "Not Spam"** — This trains Gmail
2. **Add sender to contacts** — Click the sender name → "Add to contacts"
3. **Check block list** — Settings → See all settings → Filters and Blocked Addresses

## Domain Warm-Up

Don't send 100+ emails immediately. Start with:
- Day 1-3: 5-10 emails/day
- Day 4-7: 10-25 emails/day
- Day 8-14: 25-50 emails/day
- Day 15+: 50+ emails/day

## Quick Test

After DNS setup, send a test email and check headers:
1. Open the email in Gmail
2. Click the three dots → "Show original"
3. Check for:
   - `SPF: PASS`
   - `DKIM: PASS`
   - `DMARC: PASS`

If any show FAIL, the DNS records are not set up correctly.
