import { esc, money, contactLinks } from './layout.mjs';

const feeText = (fee) => (fee ? money(fee) : 'Ask us');

const feeNote = (config) => (config.feesConfirmed
  ? 'Tuition for the whole course. Your university offer confirms the final fee.'
  : 'Example figures, not yet confirmed. Do not rely on them until we confirm in writing.');

const listNames = (items) => (items.length < 2
  ? items.join('')
  : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

// The signature element: the course drawn as a route, starting from where the student already is.
function route(config, { oneYear, twoYear, oneWhere, twoWhere }) {
  const tag = config.feesConfirmed ? 'Onshore fee' : 'Example fee';
  const panel = (kind, fee, where) => `
    <div class="fare fare-${kind}">
      <p class="fare-tag">${fee ? tag : 'Not yet confirmed'}</p>
      <p class="fare-sum">${feeText(fee)}</p>
      <p class="fare-where">${esc(where)}</p>
    </div>`;
  return `
<div class="route">
  <fieldset class="switch">
    <legend>Course length</legend>
    <input type="radio" name="len" id="len-1" checked><label for="len-1">1 year</label>
    <input type="radio" name="len" id="len-2"><label for="len-2">2 years with professional practice</label>
  </fieldset>
  <ol class="line">
    <li class="stop here"><b>You are here</b><span>Living in the UK</span></li>
    <li class="stop"><b>Year 1</b><span>Master's study</span></li>
    <li class="stop second"><b>Year 2</b><span>Professional practice</span></li>
  </ol>
  ${panel('1', oneYear, oneWhere)}
  ${panel('2', twoYear, twoWhere)}
  <p class="route-note">${feeNote(config)} <span class="second-only">Student visa work conditions apply.</span></p>
</div>`;
}

const steps = [
  ['Tell us where you stand', 'Your current visa, what you have studied and the subject you want next.'],
  ['We check your options', 'Which of our universities and courses are open to you, and the fee that applies.'],
  ['Apply with our help', 'We help you prepare documents and submit your application.'],
  ['Get your offer', 'The university confirms your course, fee and deposit in writing before you pay.'],
];

const ctaBand = (root, slug) => `
<section class="cta">
  <div class="wrap cta-in">
    <div>
      <h2>Find out what you would pay</h2>
      <p>Send a short enquiry and we will check the courses and fees open to you.</p>
    </div>
    <a class="btn btn-cyan" href="${root}enquire/${slug ? `?university=${slug}` : ''}">Check my fee</a>
  </div>
</section>`;

export function home(config) {
  const unis = config.universities;
  const withOne = unis.filter((u) => u.oneYearFee);
  const withTwo = unis.filter((u) => u.twoYearFee);
  const lowest = (list, key) => (list.length ? Math.min(...list.map((u) => u[key])) : null);
  const where = (list, key) => {
    if (!list.length) return 'Ask us about two-year courses.';
    const same = new Set(list.map((u) => u[key])).size === 1;
    return `${same ? '' : 'From, '}at ${listNames(list.map((u) => u.name))}`;
  };

  return {
    path: '',
    page: 'home',
    title: 'Edulytic UK | Master\'s for international students already in the UK',
    description: 'Reduced Master\'s fees for international students already in the UK, at University of Law, BPP University and Arden University.',
    body: `
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="kicker">For international students already in the UK</p>
      <h1>You're already here. <em>Pay the onshore fee.</em></h1>
      <p class="lede">Some universities charge international students who are in the UK a reduced fee. We help you apply for a Master's at ${listNames(unis.map((u) => esc(u.name)))}.</p>
      <div class="actions">
        <a class="btn btn-cyan" href="enquire/">Check my fee</a>
        <a class="btn btn-line" href="#universities">Compare universities</a>
      </div>
    </div>
    ${route(config, {
      oneYear: lowest(withOne, 'oneYearFee'),
      twoYear: lowest(withTwo, 'twoYearFee'),
      oneWhere: where(withOne, 'oneYearFee'),
      twoWhere: where(withTwo, 'twoYearFee'),
    })}
  </div>
</section>

<section class="section" id="universities">
  <div class="wrap">
    <div class="head">
      <h2>Our three main universities</h2>
      <p>${feeNote(config)}</p>
    </div>
    <div class="board" role="table" aria-label="Onshore Master's fees by university">
      <div class="row row-head" role="row">
        <span role="columnheader">University</span><span role="columnheader">1 year</span><span role="columnheader">2 years with professional practice</span><span role="columnheader"><span class="sr">Details</span></span>
      </div>
      ${unis.map((u) => `
      <div class="row" role="row">
        <span role="cell" class="uni"><b>${esc(u.name)}</b><small>${esc(u.summary)}</small></span>
        <span role="cell" class="sum" data-label="1 year">${feeText(u.oneYearFee)}</span>
        <span role="cell" class="sum" data-label="2 years">${feeText(u.twoYearFee)}</span>
        <span role="cell"><a class="go" href="${u.slug}/">View ${esc(u.short)}</a></span>
      </div>`).join('')}
    </div>
  </div>
</section>

<section class="section tint">
  <div class="wrap split">
    <div class="head">
      <h2>Which visa are you on now?</h2>
      <p>Tell us when you enquire. It affects what you can apply for and what changes if you switch.</p>
      <ul class="visas">
        <li><a href="enquire/?visa=student">Student</a></li>
        <li><a href="enquire/?visa=graduate">Graduate</a></li>
        <li><a href="enquire/?visa=skilled-worker">Skilled Worker</a></li>
        <li><a href="enquire/?visa=dependant">Dependant</a></li>
      </ul>
    </div>
    <div class="note">
      <h3>Check these before you switch</h3>
      <ul>
        <li>Moving to a Student visa changes your work conditions. <a href="https://www.gov.uk/student-visa" rel="noopener">Student visa on GOV.UK</a></li>
        <li>If you have studied at this level in the UK before, extra rules on academic progress can apply. <a href="https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-student" rel="noopener">Student rules on GOV.UK</a></li>
        <li>Graduate visa applications made from 1 January 2027 get 18 months instead of 2 years (3 years for doctorates). <a href="https://www.gov.uk/graduate-visa" rel="noopener">Graduate visa on GOV.UK</a></li>
        <li>Rules on bringing family members are limited for taught Master's courses. <a href="https://www.gov.uk/student-visa/family-members" rel="noopener">Family members on GOV.UK</a></li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="head"><h2>From enquiry to offer</h2></div>
    <ol class="steps">
      ${steps.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="events">
  <div class="wrap events-in">
    <div>
      <h2>Master's Scholarship Evenings</h2>
      <p data-until="2026-12-02T18:00:00Z">Next evening: Canterbury, Wednesday 2 December 2026, Canterbury Cathedral Lodge. Doors 14:00.</p>
      <p>Free dinner evenings with UK universities and a live scholarship draw. Terms apply.</p>
    </div>
    <a class="btn btn-navy" href="events/">See the evenings</a>
  </div>
</section>
${ctaBand('', '')}`,
  };
}

export function university(config, u) {
  const root = '../';
  const others = config.universities.filter((x) => x.slug !== u.slug);
  return {
    path: `${u.slug}/`,
    page: u.slug,
    title: `${u.name} onshore Master's fees | Edulytic UK`,
    description: `Master's courses at ${u.name} for international students already in the UK. Enquire about the onshore fee.`,
    body: `
<section class="hero hero-uni">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="kicker">For international students already in the UK</p>
      <h1>${esc(u.name)}</h1>
      <p class="lede">${esc(u.intro)}</p>
      <div class="actions">
        <a class="btn btn-cyan" href="${root}enquire/?university=${u.slug}">Ask about ${esc(u.short)}</a>
      </div>
    </div>
    ${route(config, {
      oneYear: u.oneYearFee,
      twoYear: u.twoYearFee,
      oneWhere: `One-year Master's at ${u.name}`,
      twoWhere: u.twoYearFee
        ? `Two years with professional practice at ${u.name}`
        : `We have not confirmed a two-year course at ${u.name}.`,
    })}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div>
      <h2>${esc(u.coursesTitle)}</h2>
      <ul class="courses">${u.courses.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <p class="source">Course information is based on <a href="${esc(u.source)}" rel="noopener">${esc(u.short)}'s own website</a>. Check there for current details. A course listed here may not carry the onshore fee.</p>
    </div>
    <dl class="facts">
      ${u.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n      ')}
    </dl>
  </div>
</section>

<section class="section tint">
  <div class="wrap">
    <h2>Compare another university</h2>
    <ul class="others">${others.map((o) => `<li><a href="${root}${o.slug}/"><b>${esc(o.name)}</b><span>${esc(o.summary)}</span></a></li>`).join('')}</ul>
  </div>
</section>
${ctaBand(root, u.slug)}`,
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
    title: 'Check my onshore fee | Edulytic UK',
    description: 'Ask which Master\'s courses and onshore fees are open to you.',
    body: `
<section class="section enquire">
  <div class="wrap split">
    <div class="head">
      <h1>Check my fee</h1>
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
      <button class="btn btn-navy" type="submit">Send enquiry</button>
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
<section class="section">
  <div class="wrap prose">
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
  </div>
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
<section class="section">
  <div class="wrap prose">
    <h1>Page not found</h1>
    <p>That address does not match a page on this site.</p>
    <p><a class="btn btn-navy" href="./">Go to the home page</a></p>
  </div>
</section>`,
  };
}
