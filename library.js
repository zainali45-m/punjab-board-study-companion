/* Study Companion Digital Library
 * Static Google Drive catalogue. Student-facing links only; no admin upload panel.
 */
var libraryResources = [
  {id:'math',title:'Mathematics PDF',subject:'math',url:'https://drive.google.com/file/d/13frehNMa87LYq5Leo1FYGNOCoDmS3M1J/view?usp=drivesdk'},
  {id:'ttq',title:'Tarjuma-tul-Quran PDF',subject:'ttq',url:'https://drive.google.com/file/d/1NpBQtmbrQhOW2uq2wTW1aM8kBc2EI5Pq/view?usp=drivesdk'},
  {id:'chemistry',title:'Chemistry PDF',subject:'chemistry',url:'https://drive.google.com/file/d/12bY8A0CE-3OxUBV7ScBCDtxWb1THDEfe/view?usp=drivesdk'},
  {id:'biology',title:'Biology PDF',subject:'biology',url:'https://drive.google.com/file/d/1oivDKCaIivQWkXoiZ_S-b8ykZg68pee4/view?usp=drivesdk'},
  {id:'english',title:'English PDF',subject:'english',url:'https://drive.google.com/file/d/1jrZaQytwPyoH179uYmSpc5qAPuhWVZAf/view?usp=drivesdk'},
  {id:'english-grammar',title:'English Grammar & Composition PDF',subject:'english',url:'https://drive.google.com/file/d/1uedfHnXHDSfDVm32fUCuD9mFnIUX0ciD/view?usp=drivesdk'},
  {id:'islamiat',title:'Islamiat PDF',subject:'islamiat',url:'https://drive.google.com/file/d/1GSoPjO6sYhez-RGf_F_hmcEQSBRzJ0-v/view?usp=drivesdk'},
  {id:'computer',title:'Computer Science PDF',subject:'cs',url:'https://drive.google.com/file/d/1us0qjTFR-Z1Hn2vTcTE9dnzM0GXifxEQ/view?usp=drivesdk'},
  {id:'physics',title:'Physics PDF',subject:'physics',url:'https://drive.google.com/file/d/1UXrvN2choOf497i1uUHsJDaVrF62QDBy/view?usp=drivesdk'}
];
var librarySearchText = '';
function libraryEsc(v) {
  return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function librarySubjectName(id) {
  var subject = typeof SUBJECTS !== 'undefined' ? SUBJECTS.find(function(x){return x.id===id;}) : null;
  return subject ? subject.name : id;
}
function renderSubjectTextbookLinks(subjectId) {
  var rows = libraryResources.filter(function(x){return x.subject===subjectId;});
  if (!rows.length) return '';
  return '<div class="mt-3 flex flex-wrap gap-2">' + rows.map(function(x) {
    return '<a href="' + libraryEsc(x.url) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold border" style="border-color:var(--border-soft);background:var(--bg-card-subtle);color:var(--ink-primary)">📘 ' + libraryEsc(x.title) + ' ↗</a>';
  }).join('') + '</div>';
}
function renderDigitalLibrary() {
  var q = librarySearchText.trim().toLowerCase();
  var rows = libraryResources.filter(function(x) {
    return !q || (x.title + ' ' + librarySubjectName(x.subject)).toLowerCase().indexOf(q) >= 0;
  });
  return '<section class="fade-in max-w-4xl mx-auto space-y-5">' +
    '<header><div class="flex items-center gap-2"><span class="text-2xl">📚</span><h1 class="text-2xl font-extrabold ink-primary">Digital Library</h1></div><p class="text-sm ink-secondary mt-1">Open your textbooks directly from Google Drive.</p></header>' +
    '<div class="cozy-card rounded-2xl p-3"><input id="librarySearch" value="' + libraryEsc(librarySearchText) + '" placeholder="Search textbooks or subjects..." aria-label="Search library" class="w-full px-3 py-3 rounded-xl border text-sm ink-primary" style="background:var(--bg-card);border-color:var(--border-soft)"></div>' +
    (rows.length ? '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' + rows.map(function(x) {
      return '<article class="cozy-card rounded-2xl p-4 flex flex-col gap-3"><div><h2 class="font-bold ink-primary">' + libraryEsc(x.title) + '</h2><p class="text-xs ink-muted mt-1">' + libraryEsc(librarySubjectName(x.subject)) + '</p></div><a href="' + libraryEsc(x.url) + '" target="_blank" rel="noopener noreferrer" class="btn-primary rounded-xl py-2.5 px-3 text-center text-xs font-bold">Open PDF ↗</a></article>';
    }).join('') + '</div>' : '<div class="cozy-card rounded-3xl p-8 text-center text-sm ink-muted">No matching PDFs found.</div>') +
    '</section>';
}
function loadLibraryResources() {}
function attachLibraryListeners() {
  if (state.view !== 'library') return;
  var search = document.getElementById('librarySearch');
  if (search) search.oninput = function() {
    var pos = search.selectionStart;
    librarySearchText = search.value;
    render();
    var next = document.getElementById('librarySearch');
    if (next) { next.focus(); next.setSelectionRange(pos,pos); }
  };
}
