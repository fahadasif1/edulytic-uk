import { esc, money, contactLinks } from './layout.mjs';

const feeText = (fee) => (fee ? money(fee) : 'Ask us');

const feeNote = (config) => (config.feesConfirmed
  ? 'Tuition for the whole course. Your university offer confirms the final fee.'
  : 'These are example figures that we have not confirmed yet. Please do not rely on them.');

const twoYearNote = 'Student visa work conditions apply to the two-year course.';

const listNames = (items) => (items.length < 2
  ? items.join('')
  : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

const feeTitle = (config) => (config.feesConfirmed ? 'Onshore tuition fees' : 'Example onshore tuition fees');

const courseFees = (config, u) => `
<table class="fees fees-one">
  <caption>${feeTitle(config)}</caption>
  <tbody>
    <tr><th scope="row">1 year</th><td>${feeText(u.oneYearFee)}</td></tr>
    <tr><th scope="row">2 years with professional practice</th><td>${feeText(u.twoYearFee)}</td></tr>
  </tbody>
</table>
<p class="small">${feeNote(config)}${u.twoYearFee ? ` ${twoYearNote}` : ''}</p>`;

const feeTable = (config, rows) => `
<table class="fees">
  <caption>${feeTitle(config)}</caption>
  <thead><tr><th scope="col">University</th><th scope="col">1 year</th><th scope="col">2 years with professional practice</th></tr></thead>
  <tbody>${rows.map((u) => `
    <tr>
      <th scope="row"><a href="${u.slug}/">${esc(u.name)}</a></th>
      <td>${feeText(u.oneYearFee)}</td>
      <td>${feeText(u.twoYearFee)}</td>
    </tr>`).join('')}
  </tbody>
</table>
<p class="small">${feeNote(config)}${rows.some((u) => u.twoYearFee) ? ` ${twoYearNote}` : ''}</p>`;

export function home(config) {
  const unis = config.universities;
  return {
    path: '',
    page: 'home',
    title: 'Edulytic UK | Master\'s fees for international students already in the UK',
    description: 'Onshore Master\'s fees for international students already in the UK, at University of Law, BPP University and Arden University.',
    body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Master's fees for international students already in the UK</h1>
      <p class="lede">If you are in the UK now, you may be able to pay a reduced tuition fee. We check whether you qualify and help you apply to ${listNames(unis.map((u) => esc(u.name)))}.</p>
      <p><a class="btn btn-cyan" href="enquire/">Ask about your fee</a></p>
    </div>
    <div class="panel">${feeTable(config, unis)}</div>
  </div>
</section>

<section class="band tint">
<div class="wrap block">
  <h2>Before you change visa</h2>
  <div>
    <p>Tell us which visa you hold now. It affects what you can apply for.</p>
    <ul>
      <li>Moving to a Student visa changes your work conditions (<a href="https://www.gov.uk/student-visa" rel="noopener">Student visa on GOV.UK</a>).</li>
      <li>If you have already studied at this level in the UK, extra rules on academic progress can apply (<a href="https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-student" rel="noopener">Student rules</a>).</li>
      <li>Graduate visa applications made from 1 January 2027 get 18 months instead of 2 years, or 3 years for doctorates (<a href="https://www.gov.uk/graduate-visa" rel="noopener">Graduate visa</a>).</li>
      <li>Rules on bringing family members are limited for taught Master's courses (<a href="https://www.gov.uk/student-visa/family-members" rel="noopener">Family members</a>).</li>
    </ul>
  </div>
</div>
</section>

<section class="band">
<div class="wrap block">
  <h2>How applying works</h2>
  <ol>
    <li>You send us your current visa, past study and the subject you want.</li>
    <li>We check which courses are open to you and what they cost.</li>
    <li>We help you prepare your documents and apply.</li>
    <li>The university confirms your course, fee and deposit in writing. Wait for this before you pay.</li>
  </ol>
</div>
</section>

<section class="band cyan">
<div class="wrap block">
  <h2>Scholarship evenings</h2>
  <div>
    <p data-until="2026-12-02T18:00:00Z">The next one is in Canterbury on Wednesday 2 December 2026, at Canterbury Cathedral Lodge. Doors open at 14:00.</p>
    <p>Dinner is free, UK universities attend and there is a live scholarship draw. Terms apply. <a href="events/">Details and booking</a></p>
  </div>
</div>
</section>`,
  };
}

export function university(config, u) {
  const root = '../';
  const others = config.universities.filter((x) => x.slug !== u.slug);
  return {
    path: `${u.slug}/`,
    page: u.slug,
    title: `${u.name} onshore Master's fees | Edulytic UK`,
    description: `Master's courses at ${u.name} for international students already in the UK. Ask about the onshore fee.`,
    body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>${esc(u.name)}</h1>
      <p class="lede">${esc(u.intro)}</p>
      <p><a class="btn btn-cyan" href="${root}enquire/?university=${u.slug}">Ask about ${esc(u.short)}</a></p>
    </div>
    <div class="panel">
      ${courseFees(config, u)}
      <p class="small">${u.twoYearFee ? '' : `We have not confirmed a two-year course at ${esc(u.name)}. `}Ask us which start dates carry the onshore fee.</p>
    </div>
  </div>
</section>

<section class="band">
<div class="wrap block">
  <h2>${esc(u.coursesTitle)}</h2>
  <div>
    <ul>${u.courses.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <p class="small">Taken from <a href="${esc(u.source)}" rel="noopener">${esc(u.short)}'s website</a>. A course listed here may not carry the onshore fee.</p>
  </div>
</div>
</section>
${u.facts.length ? `
<section class="band tint">
<div class="wrap block">
  <h2>Good to know</h2>
  <dl>${u.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
</div>
</section>` : ''}

<section class="band">
<div class="wrap block">
  <h2>Other universities</h2>
  <ul>${others.map((o) => `<li><a href="${root}${o.slug}/">${esc(o.name)}</a></li>`).join('')}</ul>
</div>
</section>`,
  };
}

export function enquire(config) {
  const field = (id, label, attrs) => `<label for="${id}">${label}</label><input id="${id}" name="${id}" ${attrs}>`;
  const select = (id, label, options, required = true) => `<label for="${id}">${label}</label>
        <select id="${id}" name="${id}"${required ? ' required' : ''}>
          <option value="">Choose one</option>
          ${options.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}
        </select>`;

  return {
    path: 'enquire/',
    page: 'enquire',
    title: 'Ask about your fee | Edulytic UK',
    description: 'Ask which Master\'s courses and onshore fees are open to you.',
    body: `
<section class="band tint">
<div class="wrap enquire">
    <div>
      <h1>Ask about your fee</h1>
      <p>Tell us a little about you. We will reply with the courses and fees we can check for your situation.</p>
      <p>Do not send passport numbers, visa documents or other ID through this form.</p>
      <ul class="contacts">${contactLinks(config).map((l) => `<li>${l}</li>`).join('')}</ul>
    </div>
    <form id="enquiry" class="form" data-endpoint="${esc(config.enquiryEndpoint)}">
      <div class="grid">
        <div>${field('name', 'Full name', 'type="text" autocomplete="name" maxlength="100" required')}</div>
        <div>${field('email', 'Email', 'type="email" autocomplete="email" maxlength="150" required')}</div>
        <div>${field('phone', 'Phone or WhatsApp', 'type="tel" autocomplete="tel" maxlength="30" pattern="[0-9+\\(\\)\\s\\-]{7,30}" title="7 to 30 digits, spaces, brackets, plus or hyphen" required')}</div>
        <div>${field('city', 'Town or city in the UK', 'type="text" autocomplete="address-level2" maxlength="80" required')}</div>
        <div>${select('visa', 'Current visa', [['student', 'Student'], ['graduate', 'Graduate'], ['skilled-worker', 'Skilled Worker'], ['dependant', 'Dependant'], ['other', 'Other']])}</div>
        <div>${select('university', 'University', [...config.universities.map((u) => [u.slug, u.name]), ['not-sure', 'Not sure yet']])}</div>
        <div>${select('duration', 'Course length', [['1-year', '1 year'], ['2-year', '2 years with professional practice'], ['not-sure', 'Not sure yet']])}</div>
        <div>${field('subject', 'Subject you want to study', 'type="text" maxlength="120"')}</div>
      </div>
      <label for="message">Anything else we should know? (optional)</label>
      <textarea id="message" name="message" rows="3" maxlength="1000"></textarea>
      <div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
      <label class="consent"><input type="checkbox" name="consent" required> <span>I agree that Edulytic may contact me about this enquiry, as described in the <a href="../privacy/">privacy notice</a>.</span></label>
      <button class="btn" type="submit">Send enquiry</button>
      <p class="status" role="status" aria-live="polite"></p>
      <noscript><p class="status">This form needs JavaScript. Please contact us using the details on this page.</p></noscript>
    </form>
</div>
</section>`,
  };
}

export function privacy(config) {
  const who = config.company.legalName || '[registered company name]';
  const mail = config.contact.email || '[privacy email address]';
  return {
    path: 'privacy/',
    page: 'privacy',
    title: 'Privacy notice | Edulytic UK',
    description: 'How enquiry details are collected and used on this website.',
    body: `
<section class="wrap prose">
    <h1>Privacy notice</h1>
    ${config.privacyReviewed ? '' : '<p class="todo-block">Draft. This notice has to be checked by the business before the site goes live.</p>'}
    <h2>Who we are</h2>
    <p>${esc(who)} ("we") runs this website and decides how your enquiry details are used. Contact: ${esc(mail)}.</p>
    <h2>What we collect</h2>
    <p>When you send the enquiry form: your name, email, phone number, town or city, current visa type, course interests, any message you write and the time you sent it. The Scholarship Evenings booking page collects its own details and explains this on that page.</p>
    <h2>Why we use it</h2>
    <p>To reply to your enquiry, check which courses and fees may be open to you, and help with an application if you ask us to. We rely on your consent, which you can withdraw at any time.</p>
    <h2>Who sees it</h2>
    <p>Our staff, and the service providers that store the data for us (Google Sheets and Google Apps Script). We send details to a university only when you ask us to apply or check eligibility. Google may process data outside the UK.</p>
    <h2>How long we keep it</h2>
    <p>Up to 24 months after our last contact with you, unless you become an applicant and we need to keep records longer.</p>
    <h2>Fonts and hosting</h2>
    <p>The site is hosted on GitHub Pages and loads fonts from Google Fonts. Both receive your IP address when pages load.</p>
    <h2>Your rights</h2>
    <p>You can ask to see, correct or delete your details, or object to how we use them. Email ${esc(mail)}. You can also complain to the <a href="https://ico.org.uk/make-a-complaint/" rel="noopener">Information Commissioner's Office</a>.</p>
</section>`,
  };
}

export function notFound() {
  return {
    path: '404.html',
    page: '404',
    title: 'Page not found | Edulytic UK',
    description: 'This page does not exist.',
    body: `
<section class="wrap prose">
    <h1>Page not found</h1>
    <p>That address does not match a page on this site.</p>
    <p><a class="btn" href="./">Go to the home page</a></p>
</section>`,
  };
}
