export const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const money = (n) => '£' + Number(n).toLocaleString('en-GB');

export const placeholder = (label) => `<span class="todo">${esc(label)} to be added</span>`;

export function contactLinks(config) {
  const { phone, whatsapp, email } = config.contact;
  const digits = (v) => v.replace(/[^\d+]/g, '');
  return [
    phone ? `<a href="tel:${esc(digits(phone))}">Call ${esc(phone)}</a>` : placeholder('UK phone'),
    whatsapp
      ? `<a href="https://wa.me/${esc(whatsapp.replace(/\D/g, ''))}" rel="noopener" target="_blank">WhatsApp ${esc(whatsapp)}</a>`
      : placeholder('WhatsApp number'),
    email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : placeholder('Email address'),
  ];
}

export function layout({ config, ready, root, path, title, description, body, page }) {
  const unis = config.universities;
  const c = config.company;
  const canonical = config.useCustomDomain ? `<link rel="canonical" href="https://${esc(config.domain)}/${path}">` : '';
  const nav = [
    ...unis.map((u) => [`${u.slug}/`, u.short, u.slug]),
    ['events/', 'Events', 'events'],
  ];
  const home = root || './';

  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${ready ? '' : '<meta name="robots" content="noindex, nofollow">'}
${canonical}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta name="theme-color" content="#132250">
<link rel="icon" href="${root}assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="${root}assets/site.css">
<script src="${root}assets/site.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${ready ? '' : '<p class="preview-bar">Preview site. Fees are example figures and contact details are not yet added.</p>'}
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${home}"><img src="${root}assets/logo-on-dark.png" alt="Edulytic" width="156" height="38"><span>UK</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">
      ${nav.map(([href, label, id]) => `<a href="${root}${href}"${page === id ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('\n      ')}
      <a class="btn btn-cyan" href="${root}enquire/"${page === 'enquire' ? ' aria-current="page"' : ''}>Ask about your fee</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-grid">
    <div>
      <img src="${root}assets/logo-on-dark.png" alt="Edulytic" width="156" height="38">
      <p>Study advice for international students who are already in the UK.</p>
      <p><a href="${esc(config.mainSiteUrl)}">Applying from outside the UK? Visit edulytic.com</a></p>
    </div>
    <div>
      <h2>Universities</h2>
      <ul>${unis.map((u) => `<li><a href="${root}${u.slug}/">${esc(u.name)}</a></li>`).join('')}</ul>
    </div>
    <div>
      <h2>Contact</h2>
      <ul>${contactLinks(config).map((l) => `<li>${l}</li>`).join('')}<li><a href="${root}enquire/">Send an enquiry</a></li></ul>
    </div>
    <div>
      <h2>Social</h2>
      <ul>
        <li><a href="https://www.facebook.com/edulyticuk" rel="noopener">Facebook</a></li>
        <li><a href="https://www.instagram.com/edulyticuk" rel="noopener">Instagram</a></li>
        <li><a href="https://www.linkedin.com/company/edulyticuk" rel="noopener">LinkedIn</a></li>
        <li><a href="https://www.tiktok.com/@edulyticuk" rel="noopener">TikTok</a></li>
        <li><a href="https://www.youtube.com/@edulyticuk" rel="noopener">YouTube</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap legal">
    <p>${c.legalName ? esc(c.legalName) : placeholder('Registered company name')}.
       Company number ${c.number ? esc(c.number) : placeholder('company number')},
       registered in ${c.registeredIn ? esc(c.registeredIn) : placeholder('country of registration')}.
       Registered office: ${c.address ? esc(c.address) : placeholder('office address')}.</p>
    <p>We help with course choice and university applications. This website does not give immigration advice. For visa questions, check GOV.UK, your university's international student team or a registered immigration adviser.</p>
    <p>University names belong to their owners. Fees, courses and entry requirements are set by each university and can change.</p>
    <p><a href="${root}privacy/">Privacy notice</a></p>
  </div>
</footer>
</body>
</html>
`;
}
