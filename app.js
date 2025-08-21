
const C = window.MW_CONFIG;
const phoneEl = document.getElementById('phone');
const sendBtn = document.getElementById('send');
const otpArea = document.getElementById('otpArea');
const otpInput = document.getElementById('otp');
const verifyBtn = document.getElementById('verify');
const authSection = document.getElementById('auth');
const wheelSection = document.getElementById('wheel');
const canvas = document.getElementById('canvas');
const spinBtn = document.getElementById('spinBtn');
const msg = document.getElementById('msg');
const result = document.getElementById('result');
const prizeEl = document.getElementById('prize');
const couponBox = document.getElementById('couponBox');
const couponEl = document.getElementById('coupon');
const expiryEl = document.getElementById('expiry');
async function api(path, opts) {
  const token = localStorage.getItem('mw_token');
  const headers = { 'Content-Type': 'application/json', ...(opts && opts.headers) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(C.API_BASE + path, { ...opts, headers });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw data;
  return data;
}
sendBtn.addEventListener('click', async ()=>{
  const ph = (phoneEl.value||'').trim();
  if (!ph) return alert('Enter phone');
  try {
    await api('/api/send-otp', { method:'POST', body: JSON.stringify({ phone: ph }) });
    otpArea.classList.remove('hidden');
    alert('OTP sent (or logged in server if DEV_MODE=true).');
  } catch(e){ alert(e.error || 'Failed'); }
});
verifyBtn.addEventListener('click', async ()=>{
  try {
    const ph = (phoneEl.value||'').trim();
    const code = (otpInput.value||'').trim();
    const data = await api('/api/verify-otp', { method:'POST', body: JSON.stringify({ phone: ph, code }) });
    localStorage.setItem('mw_token', data.token);
    authSection.classList.add('hidden');
    wheelSection.classList.remove('hidden');
    checkCanSpin();
  } catch(e){ alert(e.error || 'Verify failed'); }
});
async function checkCanSpin(){
  try {
    const data = await api('/api/can-spin');
    if (data.canSpin) { spinBtn.disabled = false; msg.textContent = ''; }
    else { spinBtn.disabled = true; msg.textContent = 'You already spun today.'; }
  } catch(e){ alert('Auth error'); localStorage.removeItem('mw_token'); location.reload(); }
}
spinBtn && spinBtn.addEventListener('click', async ()=>{
  try {
    msg.textContent = 'Spinning...';
    const data = await api('/api/spin', { method: 'POST' });
    result.classList.remove('hidden');
    prizeEl.textContent = 'You won: ' + data.prize;
    couponBox.classList.remove('hidden');
    couponEl.textContent = data.coupon;
    expiryEl.textContent = new Date(data.expiresAt).toLocaleString();
    msg.textContent = '';
  } catch(e){ alert(e.error || 'Spin failed'); msg.textContent = ''; }
});
(function init(){ if (localStorage.getItem('mw_token')) { authSection.classList.add('hidden'); wheelSection.classList.remove('hidden'); checkCanSpin(); } })();
