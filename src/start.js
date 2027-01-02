// The settings, and the start. Everything is optional: they are attributes of the script tag.
//   data-page       the key the comments are kept under in the browser; without it, the page's path
//   data-title      the page's title in the export; without it, the document's
//   data-source     the file the page is made from, for whoever changes it
//   data-version, data-commit, data-updated   the page's revision, the commit it was built from and its day
//   data-library    what the page was written for, such as "narry 0.3.1"
//   data-talk-language   what Talk listens for, such as "it-IT"; without it, "en-US"
//   data-old-page   the key of the page's comments in the review mode before Bubble Star (nimib-review), to bring them along
//   data-root       a selector: the element that holds the text; without it, <main>, or else the whole body
//   data-help       the page the ? window links to; "none" for no link
//   data-kept       the page that lists what the browser keeps (docs/kept.nim), on the same domain: the line about other pages links it
//   data-send       where a review goes: a new issue on GitHub (https://github.com/OWNER/REPO/issues/new) or a pan-pan server; adds the button Send
//   data-issues     the repository on GitHub, OWNER/REPO, whose open issues hold reviews: the comments about this page are shown on it
//   data-button     "none": no bubble that floats, on a page without a button of its own
var tag = document.currentScript, page = {};
Object.keys(tag ? tag.dataset : {}).forEach(function (k) { page[k] = tag.dataset[k]; });
page.page = page.page || location.pathname.replace(/index\.html$/, '');
page.version = page.version || '';
page.help = page.help || 'https://pietroppeter.github.io/bubble-star/how-to-review/';

function begin() {
  if (document.getElementById('bubble-star')) return;   // the script is on the page twice
  page.title = page.title || document.title || location.pathname;
  // what Bubble Star draws is in one element of its own, which its styles keep apart from the page's
  var host = document.createElement('div');
  host.id = 'bubble-star';
  host.setAttribute('data-no-talk', '');
  document.body.appendChild(host);
  var style = document.createElement('style');
  style.textContent = STYLE;
  document.head.appendChild(style);
  var root = (page.root && document.querySelector(page.root)) || document.querySelector('main') || document.body;
  review(root, host);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
