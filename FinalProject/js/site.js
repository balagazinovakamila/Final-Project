const HEADER = `
<header class="site-header">
  <div class="container d-flex align-items-center justify-content-between">
    <div class="logo">🎞️ <span class="brand">Reel Journal</span></div>
    <nav class="nav">
      <a class="nav-link" href="index.html">Home</a>
      <a class="nav-link" href="list.html">My List</a>
      <a class="nav-link" href="add.html">Add Movie</a>
      <a class="nav-link" href="search.html">Search</a>
      <a class="nav-link" href="contact.html">Contact</a>
    </nav>
  </div>
</header>`;

const FOOTER = `
<footer class="site-footer mt-5">
  <div class="container d-flex justify-content-between align-items-center">
    <div>© <span id="year"></span> Reel Journal</div>
    <div class="socials">Made by Kamila</div>
  </div>
</footer>`;

(function injectLayout(){
  const sh = document.getElementById('site-header');
  const sf = document.getElementById('site-footer');
  if (sh) sh.innerHTML = HEADER;
  if (sf) sf.innerHTML = FOOTER;
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-link').forEach(a=>{
    if(a.getAttribute('href').toLowerCase()===path) a.classList.add('active');
  });
})();
