$(function(){
  const KEY='reel_journal_movies_v1';
  const load = () => JSON.parse(localStorage.getItem(KEY) || '[]');
  const save = v => localStorage.setItem(KEY, JSON.stringify(v));
  const $id = sel => $(sel);

  const alertBox = (sel,msg,type='danger')=>{
    const $el=$id(sel); $el.removeClass('d-none alert-success alert-danger').addClass('alert-'+type).text(msg);
    setTimeout(()=> $el.addClass('d-none'), 2200);
  };
  // Seed demo once
  if(!load().length){
    save([
      {title:'Blade Runner 2049',genre:'Sci-Fi',dateWatched:'2019-06-10',rating:5,poster:'img/blade-runner.jpg',notes:'Stunning color and light.'},
      {title:'The Godfather',genre:'Drama',dateWatched:'2021-08-02',rating:5,poster:'img/godfather.jpg',notes:'Masterful composition.'},
      {title:'Inception',genre:'Action',dateWatched:'2020-03-15',rating:4,poster:'img/inception.jpg',notes:'Dreamlike lighting.'}
    ]);
  }
  //HOME
  function renderLatest(){
    const arr = load(), $wrap = $id('#latestCards').empty();
    if(!$wrap.length) return;
    if(!arr.length){ $id('#noLatest').show(); return;} else $id('#noLatest').hide();
    arr.slice(-3).reverse().forEach((m,i)=>{
      $wrap.append($(`<div class="col-md-4"><div class="card p-2">
        <img class="poster" loading="lazy" src="${m.poster||'img/poster-placeholder.jpg'}" alt="${m.title}">
        <div class="p-2"><h5>${m.title}</h5><div class="text-muted">${m.genre} • ${m.rating||'—'}⭐</div></div>
      </div></div>`).hide().fadeIn(300+i*80));
    });
  }
  function renderGrid(){
    const arr = load(), $grid = $id('#posterGrid').empty();
    if(!$grid.length) return;
    if(!arr.length){ $grid.html('<div class="col-12 text-muted">No posters yet.</div>'); return; }
    arr.forEach(m=>$grid.append(`
      <div class="col-6 col-md-3"><div class="card p-1">
        <img class="poster" loading="lazy" src="${m.poster||'img/poster-placeholder.jpg'}" alt="${m.title}" data-cat="${m.genre}">
        <div class="p-2"><strong>${m.title}</strong><div class="text-muted small">${m.genre}</div></div>
      </div></div>`));
  }
  // Lightbox
  $(document).on('click','#posterGrid img',function(){
    $('#lbImage').attr('src',$(this).attr('src')); $('#lightbox').fadeIn(160);
  });
  $('.lb-close,#lightbox').on('click',e=>{
    if(e.target.id==='lightbox'||$(e.target).hasClass('lb-close')) $('#lightbox').fadeOut(120);
  });
  // Filter buttons
  $('.filter-btn').on('click',function(){
    $('.filter-btn').removeClass('active'); $(this).addClass('active');
    const cat = $(this).data('cat');
    $('#posterGrid [data-cat]').each(function(){
      $(this).closest('.col-6,.col-md-3').toggle(cat==='all'||$(this).data('cat')===cat);
    });
  });
  //LIST
  function renderTable(){
    const $tb = $id('#tableBody').empty(); if(!$tb.length) return;
    let arr = load().map((m,i)=>({...m, idx:i+1}));
    const key = keyByIdx(sortIdx);
    arr.sort((a,b)=>{
      const av=(a[key]||'').toString().toLowerCase(), bv=(b[key]||'').toString().toLowerCase();
      if(av<bv) return sortAsc?-1:1;
      if(av>bv) return sortAsc?1:-1;
      return 0;
    });
    arr.forEach((m,i)=>{
      $tb.append($(`<tr>
        <td>${i+1}</td><td>${m.title}</td><td>${m.genre}</td><td>${m.dateWatched||'—'}</td>
        <td>${m.rating||'—'}</td><td>${(m.notes||'').slice(0,80)}</td>
        <td><button class="btn btn-sm btn-light editBtn" data-id="${i}">Edit</button>
            <button class="btn btn-sm btn-danger delBtn" data-id="${i}">Delete</button></td>
      </tr>`).hide().fadeIn(150+i*40));
    });
  }
  // Delete
  $(document).on('click','.delBtn',function(){
    if(!confirm('Delete this movie?')) return;
    const idx=+$(this).data('id'), arr=load(); arr.splice(idx,1); save(arr);
    renderTable(); renderLatest(); renderGrid(); updateChart();
  });
  // Edit open
  $(document).on('click','.editBtn',function(){
    const i=+$(this).data('id'), m=load()[i];
    $('#editIndex').val(i); $('#editTitle').val(m.title); $('#editGenre').val(m.genre);
    $('#editDate').val(m.dateWatched); $('#editRating').val(m.rating); $('#editNotes').val(m.notes);
    new bootstrap.Modal('#editModal').show();
  });
  // Edit save
  $('#editForm').on('submit',e=>{
    e.preventDefault();
    const i=+$('#editIndex').val(), arr=load();
    arr[i]={ title:$('#editTitle').val(), genre:$('#editGenre').val(), dateWatched:$('#editDate').val(),
             rating:$('#editRating').val(), notes:$('#editNotes').val(), poster:arr[i].poster||'' };
    save(arr); bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
    renderTable(); renderLatest(); renderGrid(); updateChart();
  });
  //TABLE SORT 
  let sortIdx = 0, sortAsc = true;
  const keyByIdx = i => (['idx','title','genre','dateWatched','rating','notes'][i] || 'idx');

  $(document).on('click','table thead th',function(){
    const i = $(this).index();
    if (i>5) return; 
    if (sortIdx===i) sortAsc = !sortAsc; else { sortIdx = i; sortAsc = true; }
    renderTable();
  });
  // ADD: form
  $('#addForm').on('submit',e=>{
    e.preventDefault();
    const movie = {
      title: $('#title').val().trim(),
      genre: $('#genre').val(),
      dateWatched: $('#dateWatched').val(),
      rating: $('#rating').val(),
      poster: $('#poster').val(),
      notes: $('#notes').val()
    };
    if(!movie.title || !movie.genre){ alertBox('#addAlert','Fill required fields'); return; }
    const arr=load(); arr.push(movie); save(arr);
    alertBox('#addAlert','Saved! Redirecting...','success'); setTimeout(()=>location.href='list.html',500);
  });
  //  SEARCH 
  function renderSearch(){
    const $res = $id('#searchResults'); if(!$res.length) return;
    const q=($id('#searchBar').val()||'').toLowerCase(),
          g=$id('#genreFilter').val(),
          list = load().filter(m=>(!q||m.title.toLowerCase().includes(q)) && (!g||g===m.genre));
    $res.empty();
    if(!list.length){ $id('#noSearch').show(); return;} else $id('#noSearch').hide();
    list.forEach((m,i)=>$res.append($(`<div class="col-md-4"><div class="card p-2">
      <img class="poster" loading="lazy" src="${m.poster||'img/poster-placeholder.jpg'}" alt="${m.title}">
      <div class="p-2"><h5>${m.title}</h5><div class="text-muted">${m.genre} • ${m.rating||'—'}⭐</div>
      <p class="mt-2 small">${(m.notes||'').slice(0,120)}</p></div></div></div>`).hide().slideDown(120+i*25)));
  }
  $id('#searchBar').on('input',renderSearch);
  $id('#genreFilter').on('change',renderSearch);
  // CONTACT 
  const eR=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const score=p=>!p?0:[p.length>=8,/[A-Z]/.test(p),/\d/.test(p),/[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
  $('#contactPass').on('input',()=>{
    const s=score($('#contactPass').val());
    $('#contactPwdIndicator').text('Strength: '+(s<=1?'weak':s<4?'medium':'strong'));
  });
  $('#contactForm').on('submit',e=>{
    e.preventDefault();
    const n=$('[name="name"]').val().trim(), em=$('[name="email"]').val().trim(), msg=$('[name="message"]').val().trim();
    const p=$('#contactPass').val(), c=$('#contactPassConfirm').val();
    if(!n||!em||!msg) return alertBox('#contactAlert','Fill all fields');
    if(!eR.test(em)) return alertBox('#contactAlert','Invalid email');
    if(p && p!==c) return alertBox('#contactAlert','Passwords do not match');
    alertBox('#contactAlert','Message sent!','success'); $('#contactForm')[0].reset();
  });
  renderLatest(); renderGrid(); renderTable(); renderSearch(); updateChart();
});
//THEME TOGGLE 
(function(){
  const toggle = $('<button class="theme-toggle" title="Toggle theme">🌙</button>').appendTo('body');
  const current = localStorage.getItem('theme') || 'dark';
  if (current === 'light') $('body').addClass('light');
  toggle.text(current === 'light' ? '☀️' : '🌙');
  toggle.on('click', () => {
    $('body').toggleClass('light');
    const mode = $('body').hasClass('light') ? 'light' : 'dark';
    toggle.text(mode === 'light' ? '☀️' : '🌙');
    localStorage.setItem('theme', mode);
  });
})();
