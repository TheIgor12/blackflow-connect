'use strict';
(() => {
 const box = document.getElementById('consentimento-connect');
 const link = document.getElementById('preferencias-cookies');
 if (!box || !link || typeof box.showModal !== 'function') return;
 const key = 'bf-connect-analytics-v1';
 const paused = 'bf-connect-popup-adiado';
 function read(store, item) { try { return window[store].getItem(item); } catch { return null; } }
 function open() { if (!box.open) box.showModal(); }
 link.addEventListener('click', open);
 box.querySelector('.cookies-fechar').addEventListener('click', () => box.close('adiar'));
 box.addEventListener('click', (e) => {
   if (e.target.closest('[data-consent-analytics]')) queueMicrotask(() => { if (box.open) box.close('escolha'); });
 });
 box.addEventListener('close', () => {
   if (box.returnValue !== 'escolha' && !read('localStorage', key)) {
     try { sessionStorage.setItem(paused, '1'); } catch {}
   }
   box.returnValue = '';
 });
 function firstVisit() {
   const choice = read('localStorage', key);
   if (choice !== 'aceito' && choice !== 'recusado' && !read('sessionStorage', paused)) open();
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', firstVisit, {once:true});
 else firstVisit();
})();
