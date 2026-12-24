const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = c => '$' + (c / 100).toFixed(2);
const FEE_RATE = 0.025; // demo card fee
let tip = 1000, entry = '', rating = 0, timer;

const show = id => $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
const toast = msg => {
  $('#toast').textContent = msg;
  $('#toast').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => $('#toast').classList.remove('show'), 2200);
};
const fee = () => Math.round(tip * FEE_RATE);
const total = () => tip + ($('#cover').checked ? fee() : 0);
const names = () => $$('.person.on').map(p => p.dataset.name);

function update() {
  $('#rTip').textContent = money(tip);
  $('#rFee').textContent = money(fee());
  $('#rTotal').textContent = money(total());
}
function select(btn) {
  $$('.amounts button').forEach(b => b.classList.toggle('on', b === btn));
}

$$('.person').forEach(p => p.onclick = () => {
  if (p.classList.contains('on') && names().length === 1) return toast('Choose at least one person');
  p.setAttribute('aria-pressed', p.classList.toggle('on'));
});
$$('[data-amt]').forEach(b => b.onclick = () => {
  tip = +b.dataset.amt; select(b); $('#other').textContent = 'Other'; update();
});
$('#cover').onchange = update;

// Custom amount keypad
const render = () => $('#display').textContent = '$' + (entry || '0');
function press(k) {
  if (k === '⌫') entry = entry.slice(0, -1);
  else {
    let next = entry + k;
    if (k === '.' && !entry) next = '0.';
    if (entry === '0' && k !== '.') next = k;
    if (/^\d{0,3}(\.\d{0,2})?$/.test(next) && +next <= 500) entry = next;
    else toast('Tips can be up to $500, with 2 decimals');
  }
  render();
}
['1','2','3','4','5','6','7','8','9','.','0','⌫'].forEach(k => {
  const b = document.createElement('button');
  b.textContent = k;
  if (k === '⌫') b.setAttribute('aria-label', 'Delete');
  b.onclick = () => press(k);
  $('#keys').append(b);
});
document.addEventListener('keydown', e => {
  if (!$('#pad').classList.contains('active')) return;
  if (/^[\d.]$/.test(e.key)) press(e.key);
  if (e.key === 'Backspace') press('⌫');
});
$('#other').onclick = () => { entry = ''; render(); show('pad'); };
$('#cancel').onclick = () => show('tip');
$('#use').onclick = () => {
  const cents = Math.round(+entry * 100);
  if (!(cents >= 100)) return toast('Enter at least $1');
  tip = cents; select($('#other')); $('#other').textContent = money(tip).replace('.00', ''); update(); show('tip');
};

// Simulated payment
$$('.pay').forEach(b => b.onclick = () => {
  const label = b.textContent;
  $$('#tip button').forEach(x => x.disabled = true);
  b.textContent = 'Sending…';
  setTimeout(() => {
    $$('#tip button').forEach(x => x.disabled = false);
    b.textContent = label;
    $('#summary').textContent = `${money(total())} paid. ${money(tip)} goes to ${names().join(' and ')}.`;
    show('done');
  }, 1200);
});

// Rating and feedback
const words = ['Poor', 'Fair', 'Good', 'Great', 'Excellent'];
const rate = n => {
  rating = n;
  $$('#stars button').forEach((s, i) => s.classList.toggle('on', i < n));
  $('#word').textContent = n ? words[n - 1] : 'Tap a star';
};
words.forEach((w, i) => {
  const s = document.createElement('button');
  s.textContent = '★';
  s.setAttribute('aria-label', `${i + 1} stars, ${w}`);
  s.onclick = () => rate(i + 1);
  $('#stars').append(s);
});
$$('.chips button').forEach(c => c.onclick = () => c.classList.toggle('on'));
$('#send').onclick = () => {
  if (!rating) return toast('Tap a star first');
  $('#send').disabled = true;
  $('#send').textContent = 'Feedback sent';
  toast('Thanks for your feedback');
};
$('#again').onclick = () => {
  rate(0);
  $$('.chips button').forEach(c => c.classList.remove('on'));
  $('#send').disabled = false;
  $('#send').textContent = 'Send feedback';
  show('tip');
};
update();
