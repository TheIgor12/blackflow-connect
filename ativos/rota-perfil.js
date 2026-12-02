(() => {
  'use strict';
  // Só redireciona para um caminho interno bem formado; não propaga query ou fragmento.
  const m = location.pathname.match(/^\/@([a-z0-9][a-z0-9-]{1,39}[a-z0-9])\/?$/);
  if (m) location.replace('/p/' + m[1] + '/');
})();
