const $ = id => document.getElementById(id);
const song = $('song');
const show = id => {
  document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id));
  document.body.dataset.s = id;
  if (window.scene3d) scene3d(id);
};

$('start').onclick = () => {
  // Telefonda səsin sonradan çalınması üçün klik zamanı icazə alınır
  song.muted = true;
  song.play().then(() => { song.pause(); song.currentTime = 0; song.muted = false; }).catch(() => {});
  show('s1');
  setTimeout(() => show('s2'), 4200);
  setTimeout(() => { show('s3'); }, 8500);
  setTimeout(() => show('s4'), 17500);
};

$('next').onclick = () => {
  show('s5');
  song.muted = false;
  song.currentTime = 0;
  song.play().catch(() => {});
};

$('again').onclick = () => location.reload();

