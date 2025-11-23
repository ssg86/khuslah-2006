/* app.js
  - ملف الوظائف المركزي: cart, add to cart, update count, users (localStorage)
  - ملاحظة: لتعديل المنتجات/صورهم افتحي صفحات الأقسام (مثلاً shampoo.html) وعدلي الكروت هناك.
*/

/* ----------------- Helpers ----------------- */
function getCart(){
  return JSON.parse(localStorage.getItem('kh_cart') || '{"items":[]}');
}
function saveCart(cart){
  localStorage.setItem('kh_cart', JSON.stringify(cart));
}
function updateCartCount(){
  const el = document.getElementById('cart-count');
  if(!el) return;
  const cart = getCart();
  const total = cart.items.reduce((s,i)=>s+i.qty,0);
  el.textContent = total;
}

/* ----------------- Add to cart ----------------- */
/* Usage: any button with class 'add-to-cart' and data attributes:
   data-id, data-name, data-price, data-img
*/
function addToCartFromButton(btn){
  const id = btn.dataset.id;
  const name = btn.dataset.name;
  const price = parseFloat(btn.dataset.price);
  const img = btn.dataset.img || '';
  const cart = getCart();
  const found = cart.items.find(x=>x.id===id);
  if(found) found.qty += 1;
  else cart.items.push({id,name,price,qty:1,img});
  saveCart(cart);
  updateCartCount();
}

/* bind all add buttons on page */
function bindAddButtonsOnPage(){
  document.querySelectorAll('.add-to-cart').forEach(b=>{
    b.addEventListener('click', function(e){
      e.preventDefault();
      addToCartFromButton(this);
      this.textContent = 'Added ✓';
      setTimeout(()=> this.textContent = 'Add to cart', 700);
    });
  });
}

/* ----------------- Cart page functions ----------------- */
function renderCartPage(){
  const cart = getCart();
  const area = document.getElementById('cart-area');
  const empty = document.getElementById('cart-empty');
  if(!area) return;
  area.innerHTML = '';
  if(!cart.items.length){ empty.style.display='block'; return; }
  empty.style.display='none';

  const table = document.createElement('table');
  table.className = 'cart-table';
  table.innerHTML = `<thead><tr>
    <th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th>
  </tr></thead>`;
  const tbody = document.createElement('tbody');

  cart.items.forEach(it=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td style="display:flex;gap:10px;align-items:center">
      <div style="width:60px;height:60px;background:#fde8ef;border-radius:8px;overflow:hidden">
        ${it.img ? <img src="${it.img}" style="width:100%;height:100%;object-fit:cover"> : ''}
      </div>
      <div>${it.name}</div>
    </td>
    <td>SAR ${it.price}</td>
    <td>
      <button class="qty-btn" data-id="${it.id}" data-op="-">-</button>
      <span style="margin:0 10px">${it.qty}</span>
      <button class="qty-btn" data-id="${it.id}" data-op="+">+</button>
    </td>
    <td>SAR ${it.price * it.qty}</td>`;
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  area.appendChild(table);

  // bind qty buttons
  area.querySelectorAll('.qty-btn').forEach(b=>{
    b.addEventListener('click', function(){
      const id = this.dataset.id;
      const op = this.dataset.op;
      const cart = getCart();
      const it = cart.items.find(x=>x.id===id);
      if(!it) return;
      if(op === '+') it.qty += 1;
      else it.qty = Math.max(0, it.qty - 1);
      cart.items = cart.items.filter(x=>x.qty>0);
      saveCart(cart);
      renderCartPage();
      updateCartCount();
    });
  });
}

/* ----------------- Simple login/signup (localStorage) ----------------- */
function doSignup(name,email,password){
  let users = JSON.parse(localStorage.getItem('kh_users') || '[]');
  if(users.find(u=>u.email === email)) return {ok:false, msg:'Email exists'};
  users.push({name,email,password});
  localStorage.setItem('kh_users', JSON.stringify(users));
  localStorage.setItem('kh_user_active', JSON.stringify({name,email}));
  return {ok:true};
}
function doLogin(email,password){
  let users = JSON.parse(localStorage.getItem('kh_users') || '[]');
  const u = users.find(x=>x.email===email && x.password===password);
  if(u){
    localStorage.setItem('kh_user_active', JSON.stringify({name:u.name,email:u.
	
	
	email}));
    return {ok:true};
  }
  return {ok:false, msg:'Invalid credentials'};
}

/* ----------------- Init on DOM load ----------------- */
document.addEventListener('DOMContentLoaded', function(){
  bindAddButtonsOnPage();
  updateCartCount();

  // If on cart page
  if(document.getElementById('cart-area')) renderCartPage();

  // expose for inline onclick usage if needed
  window.KH = {
    addToCartFromButton, updateCartCount, doSignup, doLogin
  };
});