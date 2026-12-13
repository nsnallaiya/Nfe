# NSN Farms ERP

An iPhone-first, offline-capable farm management application based on **NSN Farms ERP — Requirements and Solution Design v1.3.1**.

## Current implementation
- Responsive dashboard and seven navigation areas: Dashboard, Transactions, Payroll, Crops, Reports, Home, Masters.
- Local passphrase gateway and AES-256-GCM encrypted data vault in IndexedDB (PBKDF2-SHA256, 310,000 iterations).
- Transaction capture with partial revenue receipts and crop tagging.
- Crop-cycle register.
- Employee master and daily attendance with wage snapshots and multipliers.
- Separate household expense ledger.
- Crop-wise operating summary and CSV export.
- Encrypted backup and restore.
- GitHub Pages workflow and PWA service worker.

## Important scope and accounting limitations
This is the first functional implementation baseline, not yet a certified production accounting/payroll system. The v1.3.1 specification also requires FIFO advance recovery, formal settlement/payment lifecycle, monthly salary payroll, fertilizer plans, buyers/category masters, opening balances, double-entry journals, receivables/payables, A4 PDF reports, payslips, biometric/native app locks, historical balance sheet and fuller audit trail. These must be implemented and validated before relying on the system for statutory or final financial records. Current web vault stores an encrypted application data payload in IndexedDB; it is not SQLCipher and does not provide native Windows/Android/iOS builds.

No server, cloud sync, analytics, or external API is used by the application. Google Fonts is referenced for typography; remove the `@import` in `src/styles.css` for a strictly zero-network runtime. After initial deployment, the PWA shell is cached, but users must test offline operation on the actual iPhone.

## Local development
Requires Node.js 22 or later.

```bash
npm install
npm run dev
npm run build
npm run preview
```

## GitHub Pages
1. Create a repository named `nsn-farms-erp`.
2. Upload all files, including hidden `.github/workflows/deploy.yml`.
3. Push to the `main` branch.
4. In repository Settings → Pages, choose **GitHub Actions** as the build/deployment source.
5. Wait for the `Deploy NSN Farms ERP` workflow to complete.
6. The expected URL is `https://YOUR-USERNAME.github.io/nsn-farms-erp/`.
7. Open in Safari, use Share → Add to Home Screen.

If the repository name changes, update `base` in `vite.config.ts` to match the repository path.

## Data protection
- The source repository contains application code only. Never commit farm data, backups, passphrases, keys, or employee personal information.
- The passphrase cannot be recovered. If it is lost, data encrypted with it cannot be unlocked.
- Export encrypted backups regularly and store them separately.
- iOS Safari may evict site data under storage pressure. Validate installed PWA persistence and restore procedure before entering important records.
- GitHub Pages Free generally requires a public repository; source code will be visible. The application data remains local and encrypted.

## Pre-production test checklist
- Create/unlock vault, reject wrong passphrase, reload, relock.
- Create income/expense, partial receipt, crop and employee records.
- Record attendance multipliers and verify wage snapshot.
- Confirm home ledger is excluded from farm totals.
- Export and restore encrypted backup.
- Check CSV output.
- Test on iPhone Safari and installed Home Screen PWA.
- Test airplane mode after first load.
- Validate browser storage persistence and backup recovery.
- Complete missing payroll, journal, audit and report requirements before operational use.
