const $ = (id) => document.getElementById(id);
const api = window.licenceApi;

function show(lic) {
  $('enter').hidden = !!lic;
  $('done').hidden = !lic;
  if (lic) {
    $('who').textContent = [lic.name, lic.email].filter(Boolean).join(' · ');
    $('start').focus();
  } else $('key').focus();
}

async function unlock() {
  $('go').disabled = true;
  const r = await api.activate($('key').value);
  if (r && !r.error) return show(r);
  $('error').textContent = (r && r.error) || 'Something went wrong. Please try again.';
  $('go').disabled = false;
}

$('key').addEventListener('input', () => {
  $('error').textContent = '';
  $('go').disabled = !$('key').value.trim();
});
$('key').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (!$('go').disabled) unlock();
});
$('go').onclick = unlock;
$('pick').onclick = async () => {
  const text = await api.pick();
  if (text == null) return;
  $('key').value = text.trim();
  unlock();
};
$('start').onclick = () => api.done();

api.get().then(show);
