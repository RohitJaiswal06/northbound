async function loadTrips(){
 const r=await fetch('/api/trips'); const trips=await r.json();
 const grid=document.getElementById('tripGrid'), select=document.getElementById('trip');
 grid.innerHTML=trips.map(t=>`<article class="card"><img src="${t.image_url}" alt="${t.title}"><div class="cardBody"><div class="meta"><span>${t.location}</span><span>${t.duration}</span></div><h3>${t.title.replace(' & ',' &<br>')}</h3><p>${t.description}</p><div class="price"><strong>₹${t.price.toLocaleString('en-IN')} <small>/ person</small></strong><a href="#book" onclick="document.getElementById('trip').value='${t.slug}'">Book →</a></div></div></article>`).join('');
 select.innerHTML=trips.map(t=>`<option value="${t.slug}">${t.title} — ₹${t.price.toLocaleString('en-IN')}</option>`).join('');
}
document.getElementById('bookingForm').addEventListener('submit',async e=>{
 e.preventDefault(); const msg=document.getElementById('msg'); msg.textContent='Creating your secure payment link…';
 const data=Object.fromEntries(new FormData(e.target).entries()); data.travellers=Number(data.travellers);
 try{const r=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const out=await r.json();if(!r.ok)throw new Error(out.error||'Something went wrong');msg.textContent=`Booking ${out.booking_ref} created. Opening payment…`;window.location.href=out.payment_url}catch(err){msg.textContent=err.message}}
);
loadTrips();