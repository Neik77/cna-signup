// Show the correct side of a dated promotion, using the visitor's current time.
function prices() {
  document.querySelectorAll('[data-ends]').forEach(function (box) {
    var over = Date.now() >= Date.parse(box.dataset.ends);
    box.querySelector('[data-when=before]').hidden = over;
    box.querySelector('[data-when=after]').hidden = !over;
  });
}
prices();
setInterval(prices, 30000);

document.documentElement.classList.add('js');
var btn = document.querySelector('.navbtn'), nav = document.getElementById('nav');
btn.addEventListener('click', function () {
  var open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
  btn.textContent = open ? 'Close' : 'Menu';
});
var menus = document.querySelectorAll('.social details');
document.addEventListener('click', function (e) { menus.forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  menus.forEach(function (d) { if (d.open) { d.open = false; d.querySelector('summary').focus(); } });
  if (nav.classList.contains('open')) { btn.click(); btn.focus(); }
});
var topic = document.getElementById('topic'), want = new URLSearchParams(location.search).get('topic');
if (topic && want && [].some.call(topic.options, function (o) { return o.value === want; })) topic.value = want;

