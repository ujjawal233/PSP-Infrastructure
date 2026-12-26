const toggle=document.querySelector('.menu-toggle');
const links=document.querySelector('.nav-links');
if(toggle&&links){toggle.addEventListener('click',()=>{links.classList.toggle('open');toggle.setAttribute('aria-expanded',links.classList.contains('open'));});}
const current=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('.nav-links a').forEach(a=>{if(a.getAttribute('href')===current)a.classList.add('active');});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const form=document.querySelector('#contact-form');
if(form){
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const button=form.querySelector('button[type="submit"]');
    const status=form.querySelector('#form-status');
    button.disabled=true;
    status.textContent='Submitting your enquiry...';
    status.classList.remove('error');
    try{
      const response=await fetch('/api/enquiries',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.message||'Unable to submit your enquiry.');
      form.reset();
      status.textContent='Thank you. Your enquiry has been submitted successfully.';
    }catch(error){
      status.textContent=error.message||'Unable to submit your enquiry. Please try again.';
      status.classList.add('error');
    }finally{
      button.disabled=false;
    }
  });
}
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());

// Floating WhatsApp enquiry shortcut — PSP Infrastructure business contact.
document.addEventListener('DOMContentLoaded',()=>{
  const wa=document.createElement('a');
  wa.href='https://wa.me/917822880320?text='+encodeURIComponent('Hello PSP Infrastructure, I would like to enquire about your services.');
  wa.target='_blank'; wa.rel='noopener';
  wa.setAttribute('aria-label','Chat with PSP Infrastructure on WhatsApp');
  wa.textContent='WhatsApp';
  Object.assign(wa.style,{position:'fixed',right:'20px',bottom:'20px',zIndex:'30',background:'#16834a',color:'#fff',padding:'12px 17px',fontWeight:'700',fontSize:'14px',boxShadow:'0 8px 25px rgba(0,0,0,.18)'});
  document.body.appendChild(wa);
});
