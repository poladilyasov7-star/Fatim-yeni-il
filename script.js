const $ = id => document.getElementById(id);
const song = $('song');
const show = id => document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id));

$('start').onclick = () => {
  // Telefonda səsin sonradan çalınması üçün klik zamanı icazə alınır
  song.muted = true;
  song.play().then(() => { song.pause(); song.currentTime = 0; song.muted = false; }).catch(() => {});
  show('s1');
  setTimeout(() => show('s2'), 4200);
  setTimeout(() => { show('s3'); grow(); }, 8500);
  setTimeout(() => show('s4'), 17500);
};

$('next').onclick = () => {
  show('s5');
  song.muted = false;
  song.currentTime = 0;
  song.play().catch(() => {});
};

$('again').onclick = () => location.reload();

function grow() {
  const c = $('tree'), x = c.getContext('2d');
  const w = c.width = c.clientWidth * 2, h = c.height = c.clientHeight * 2;
  const s = Math.min(w, h);

  function branch(px, py, len, angle, width, depth) {
    const nx = px + Math.sin(angle) * len, ny = py - Math.cos(angle) * len;
    x.strokeStyle = '#5a2a2e'; x.lineWidth = width; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
    if (depth) setTimeout(() => [-0.5, 0.45].forEach(d =>
      branch(nx, ny, len * 0.76, angle + d + (Math.random() - 0.5) * 0.2, width * 0.65, depth - 1)), 350);
  }
  branch(w / 2, h, s * 0.25, 0, s * 0.035, 6);

  // Ürək formasında yarpaqlar
  let n = 0;
  const colors = ['#e3064f', '#ff5b8a', '#ff94b0', '#ffa64d'];
  setTimeout(function leaves() {
    for (let i = 0; i < 8; i++, n++) {
      const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * s / 38;
      const lx = w / 2 + r * 16 * Math.sin(t) ** 3;
      const ly = h - s * 0.68 - r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const z = s * (0.012 + Math.random() * 0.014);
      x.fillStyle = colors[n % 4];
      x.beginPath(); x.moveTo(lx, ly + z);
      x.bezierCurveTo(lx - z * 2, ly - z * 0.3, lx - z * 0.7, ly - z * 1.6, lx, ly - z * 0.5);
      x.bezierCurveTo(lx + z * 0.7, ly - z * 1.6, lx + z * 2, ly - z * 0.3, lx, ly + z);
      x.fill();
    }
    if (n < 700) setTimeout(leaves, 40);
  }, 2300);
}
