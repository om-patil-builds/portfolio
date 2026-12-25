This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Contact form

The contact form sends enquiries through `POST /api/contact` on the Next.js server. Nodemailer connects to Gmail using mandatory STARTTLS on port 587 or direct TLS on port 465. The authenticated account receives each message. Replying in Gmail addresses the visitor.

1. Enable 2-Step Verification on the Gmail account that should receive enquiries and [create a dedicated Google app password](https://support.google.com/accounts/answer/185833?hl=en). Some managed accounts restrict this option.
2. Set `GMAIL_USER` to the full Gmail address and `GMAIL_APP_PASSWORD` to the 16-character app password in the project’s ignored `.env` or `.env.local` file. See [the template](.env.example). The optional `SMTP_HOST` must be `smtp.gmail.com` and `SMTP_FROM` must be blank or match the login address. Set `SMTP_PORT=587` for STARTTLS. Omitting the port selects 465.
3. Restart the Next.js server. For production, add the same settings to your host’s server environment and redeploy. Keep credentials out of the client bundle and version control. The host must allow outbound SMTP on the selected port.
4. Submit an enquiry and check the destination inbox. The form clears when SMTP accepts the message. If delivery fails, the form keeps the input for retry.

The route validates fields, restricts subjects to the three topics, checks browser origins and rejects a filled honeypot. It limits SMTP attempts in a rolling ten-minute window to three per sender address, five per client IP on Vercel and thirty total per running instance. Counters reset on restart. Use a hosting-level rate limit on `POST /api/contact` for shared enforcement across instances.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
