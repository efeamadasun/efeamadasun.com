// The words that describe the site, used on the home page, in search results, the feed and llms.txt.
export const tagline = 'Measured thoughts on software.';
export const role = 'Software Generalist';
// Who writes this, in the form search engines read. The same everywhere, so they can tell it's one person.
export const me = {
  '@type': 'Person', '@id': 'https://efeamadasun.com/about/#efe', name: 'Efe Amadasun', url: 'https://efeamadasun.com/about/',
  jobTitle: role, sameAs: ['https://www.linkedin.com/in/efeamadasun'],
};

// Contact address for the About page. Set it as a repository variable named CONTACT_EMAIL on GitHub
// (Settings, Secrets and variables, Actions, Variables). Without it, the page explains the address in words.
export const contact = process.env.CONTACT_EMAIL ?? '';

// Visitor counts by GoatCounter, without cookies. Put in the site code from the account: "efe" for efe.goatcounter.com.
// Empty means no tracking at all. The privacy page changes to match, and nothing is counted until that page is live.
export const goatcounter = 'efeamadasun';

// Newsletter form. Stays hidden on the live site until "action" is filled in.
// Kit:        action https://app.kit.com/forms/FORM_ID/subscriptions, field email_address
// Buttondown: action https://buttondown.com/api/emails/embed-subscribe/USERNAME, field email
export const newsletter = { action: '', field: 'email', provider: '' };

// Impressum and privacy policy. Both stay hidden on the live site until every field is filled in.
// This file is public on GitHub, so only put in what you are happy to show on the site.
export const legal = {
  name: 'Efe Amadasun',
  address: '', // full postal address where official letters reach you; a c/o service address is possible
  email: '', // a working address, ideally one made for the site
  phone: '', // phone number, or another fast way to reach you
};
export const legalReady = Object.values(legal).every(Boolean);
