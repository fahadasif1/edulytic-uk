# Edulytic UK website

Website for international students who are already in the UK, covering University of Law, BPP University and Arden University. Planned address: `edulytic.co.uk`. The main site is [edulytic.com](https://edulytic.com).

## Pages

| Address | Page |
|---|---|
| `/` | Home and fee comparison |
| `/university-of-law/`, `/bpp-university/`, `/arden-university/` | University pages |
| `/events/` | Master's Scholarship Evenings (copy of the live events page) |
| `/enquire/` | Enquiry form |
| `/privacy/` | Privacy notice (draft) |

## Making changes

1. Edit `site.config.json` (fees, courses, contacts, company details) or the files in `src/`.
2. Build: `node tools/build.mjs`
3. Test: `node --test tests/*.test.mjs`
4. Preview: `python3 -m http.server 8080 --directory docs`, then open http://localhost:8080
5. Commit and push. GitHub Pages serves the `docs/` folder.

Never edit `docs/` by hand: every build replaces it. No installs are needed beyond Node.

## Events page

`/events/` is a copy of the page in the `edulytic-masters-scholarship` repo, which stays live at its own address. **Its form sends real bookings to the events sheet, so do not test it with made-up details.**

When the events page changes, update the copy:

```
node tools/sync-events.mjs
node tools/build.mjs
```

The "Next evening" line on the home page is in `src/pages.mjs` and hides itself after its date.

## Enquiry form (Google Sheet)

1. Create a **new** Google Sheet, for example "Edulytic UK enquiries".
2. Open Extensions > Apps Script and paste in `apps-script/Code.gs`.
3. Choose the `setup` function and press Run. Approve the permissions.
4. Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**.
5. Copy the web app address (ends in `/exec`) into `enquiryEndpoint` in `site.config.json`.
6. Build and push. Send one clearly marked test enquiry and check that it reaches the sheet.

## Before launch

`node tools/check.mjs --launch` lists what is still missing. While anything is missing, the site shows a preview banner and asks search engines not to list it.

- [ ] Confirm every fee, and that it is for the whole course, with each university. Then set `feesConfirmed` to `true`.
- [ ] Confirm which courses, intakes and visa types qualify for the onshore fee.
- [ ] Confirm a two-year course at BPP or Arden before adding a two-year fee for them.
- [ ] Confirm you may name each university in this way (check the agent agreement).
- [ ] Add UK phone, WhatsApp, email and registered company details.
- [ ] Connect the enquiry form.
- [ ] Have the privacy notice checked, check whether ICO registration is needed, then set `privacyReviewed` to `true`.
- [ ] Have the visa wording checked by someone qualified. In the UK, immigration advice may only be given by registered or authorised advisers.

## Putting it on edulytic.co.uk

1. Register `edulytic.co.uk` (it was unregistered on 27 November 2026).
2. At the DNS provider add four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. Add a `CNAME` record for `www` pointing to `fahadasif1.github.io`.
3. Set `useCustomDomain` to `true`, build and push.
4. In the repo's Settings > Pages, confirm the custom domain and turn on "Enforce HTTPS".
5. Verify the domain in your GitHub account's Pages settings so no one else can claim it.
