(() => {
 'use strict';
 // Old links pointing to a particular scene at the former home address.
 if (/^#(?:cover|lodebar|promise|david|table|jesus|grace)$/.test(location.hash)) {
  location.replace('./invitation.html'+location.hash); return;
 }
 const field=document.querySelector('[data-filter]');
 if(!field)return;
 const groups=[...document.querySelectorAll('[data-group]')];
 field.addEventListener('input',()=>{
  const query=field.value.trim().toLocaleLowerCase();
  let found=false;
  for(const group of groups){
   const cards=[...group.querySelectorAll('[data-library-card]')];
   for(const card of cards)card.hidden=!card.textContent.toLocaleLowerCase().includes(query);
   group.hidden=cards.every(card=>card.hidden);
   found||=!group.hidden;
  }
  document.querySelector('[data-no-matches]').hidden=found;
 });
})();
