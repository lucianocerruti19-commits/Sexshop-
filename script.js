// --- Usuarios ---
let users = [
  {username: 'admin', password: 'tutto2026', role: 'admin'},
  {username: 'supervisor', password: 'tutto2026', role: 'supervisor'},
  {username: 'vendedor', password: 'tutto2026', role: 'vendedor'}
];

// --- Categorías ---
let categories = [
  'Geles','Masajes','Perfumes','Juegos','Vibradores','Consoladores','Plug Anal',
  'Protesis','Realísticos','Dobles','Colaboradores','Penetrables','Ellas','Succionadores','Sado','Disfraces'
];

// --- Inventario y ventas ---
let inventory = JSON.parse(localStorage.getItem('inventory')) || [];
let sales = JSON.parse(localStorage.getItem('sales')) || [];
let currentUser = null;

// --- ELEMENTOS DOM ---
const loginScreen = document.getElementById('login-screen');
const appScreen = document.getElementById('app-screen');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginError = document.getElementById('login-error');
const inventoryTableBody = document.querySelector('#inventory-table tbody');
const categoryList = document.getElementById('category-list');

const adminPanel = document.getElementById('admin-panel');
const adminToggle = document.getElementById('admin-toggle');
const addForm = document.getElementById('add-product-form');
const productCategorySelect = document.getElementById('product-category');

const historyPanel = document.getElementById('sales-history');
const historyToggle = document.getElementById('history-toggle');
const historyList = document.getElementById('history-list');
const filterCategory = document.getElementById('filter-category');
const filterUser = document.getElementById('filter-user');
const filterDate = document.getElementById('filter-date');

// --- LOGIN ---
loginBtn.addEventListener('click', ()=>{
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const user = users.find(u=>u.username===username && u.password===password);
  if(user){
    currentUser = user;
    loginScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');
    renderCategories();
    renderInventory(categories[0]);
    renderCategoryOptions();
    renderFilterOptions();
    if(user.role==='vendedor'){
      adminToggle.style.display='none';
      historyToggle.style.display='none';
    } else { adminToggle.style.display='block'; historyToggle.style.display='block'; }
  } else loginError.textContent='Usuario o contraseña incorrectos';
});

logoutBtn.addEventListener('click', ()=>{
  currentUser=null;
  loginScreen.classList.remove('hidden');
  appScreen.classList.add('hidden');
  inventoryTableBody.innerHTML='';
});

// --- CATEGORÍAS ---
function renderCategories(){
  categoryList.innerHTML='';
  categories.forEach(cat=>{
    const li=document.createElement('li');
    li.textContent=cat;
    li.addEventListener('click', ()=>{
      document.querySelectorAll('#category-list li').forEach(i=>i.classList.remove('active'));
      li.classList.add('active');
      renderInventory(cat);
    });
    categoryList.appendChild(li);
  });
  categoryList.firstChild.classList.add('active');
}

// --- INVENTARIO ---
function renderInventory(category){
  inventoryTableBody.innerHTML='';
  inventory.filter(p=>p.category===category).forEach(product=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`
      <td>${product.name}</td>
      <td>${product.brand||'-'}</td>
      <td>${product.size||'-'}</td>
      <td>${product.price}</td>
      <td>${product.quantity}</td>
      <td>${product.category}</td>
      <td>${currentUser.role!=='vendedor'?`<button onclick="editProduct(${product.id})">Editar</button>`:''}</td>
      <td>${currentUser.role!=='vendedor'?`<button onclick="deleteProduct(${product.id})">Eliminar</button>`:''}</td>
      <td><button onclick="sellProduct(${product.id})">Vender</button></td>
    `;
    inventoryTableBody.appendChild(tr);
  });
}

// --- PANEL ADMIN ---
adminToggle.addEventListener('click', ()=>adminPanel.classList.toggle('hidden'));
function renderCategoryOptions(){
  productCategorySelect.innerHTML='';
  categories.forEach(c=>{
    const opt=document.createElement('option');
    opt.value=c; opt.textContent=c;
    productCategorySelect.appendChild(opt);
  });
}

// --- AGREGAR PRODUCTO ---
addForm.addEventListener('submit', e=>{
  e.preventDefault();
  const newProduct={
    id: Date.now(),
    name: document.getElementById('product-name').value,
    brand: document.getElementById('product-brand').value,
    size: document.getElementById('product-size').value,
    price: parseFloat(document.getElementById('product-price').value),
    quantity: parseInt(document.getElementById('product-quantity').value),
    category: productCategorySelect.value
  };
  inventory.push(newProduct);
  localStorage.setItem('inventory', JSON.stringify(inventory));
  renderInventory(newProduct.category);
  addForm.reset();
});

// --- EDITAR ---
window.editProduct = function(id){
  const p=inventory.find(i=>i.id===id);
  const name=prompt('Nombre',p.name);
  const brand=prompt('Marca',p.brand);
  const size=prompt('Tamaño',p.size);
  const price=prompt('Precio',p.price);
  const qty=prompt('Cantidad',p.quantity);
  if(name) p.name=name;
  if(brand!==null) p.brand=brand;
  if(size!==null) p.size=size;
  if(price) p.price=parseFloat(price);
  if(qty) p.quantity=parseInt(qty);
  localStorage.setItem('inventory', JSON.stringify(inventory));
  renderInventory(p.category);
};

// --- ELIMINAR ---
window.deleteProduct = function(id){
  if(confirm('Eliminar producto?')){
    const idx=inventory.findIndex(i=>i.id===id);
    const cat=inventory[idx].category;
    inventory.splice(idx,1);
    localStorage.setItem('inventory', JSON.stringify(inventory));
    renderInventory(cat);
  }
};

// --- VENDER ---
window.sellProduct = function(id){
  const product=inventory.find(p=>p.id===id);
  if(product.quantity>0){
    product.quantity--;
    sales.push({productId:id,user:currentUser.username,date:new Date()});
    localStorage.setItem('inventory', JSON.stringify(inventory));
    localStorage.setItem('sales', JSON.stringify(sales));
    renderInventory(product.category);
    renderHistory();
  } else alert('Producto agotado');
};

// --- HISTORIAL ---
historyToggle.addEventListener('click', ()=>historyPanel.classList.toggle('hidden'));
function renderFilterOptions(){
  filterCategory.innerHTML='<option value="all">Todas</option>';
  categories.forEach(c=>{const opt=document.createElement('option'); opt.value=c; opt.textContent=c; filterCategory.appendChild(opt);});
  filterUser.innerHTML='<option value="all">Todos</option>';
  users.forEach(u=>{const opt=document.createElement('option'); opt.value=u.username; opt.textContent=u.username; filterUser.appendChild(opt);});
}
filterCategory.addEventListener('change', renderHistory);
filterUser.addEventListener('change', renderHistory);
filterDate.addEventListener('change', renderHistory);

function renderHistory(){
  historyList.innerHTML='';
  let filtered=[...sales];
  if(filterCategory.value!=='all'){ filtered = filtered.filter(s=>inventory.find(p=>p.id===s.productId).category===filterCategory.value);}
  if(filterUser.value!=='all'){ filtered = filtered.filter(s=>s.user===filterUser.value);}
  const now=new Date();
  if(filterDate.value==='day'){ filtered=filtered.filter(s=>sameDay(new Date(s.date),now));}
  else if(filterDate.value==='week'){ filtered=filtered.filter(s=>sameWeek(new Date(s.date),now));}
  else if(filterDate.value==='month'){ filtered=filtered.filter(s=>sameMonth(new Date(s.date),now));}
  if(filtered.length===0){ historyList.innerHTML='<p>No hay ventas con esos filtros</p>'; return; }
  filtered.forEach(s=>{
    const p=inventory.find(prod=>prod.id===s.productId);
    const div=document.createElement('div');
    div.innerHTML=`<strong>${p.name}</strong> - $${p.price} - ${p.category} - Vendedor: ${s.user} - ${new Date(s.date).toLocaleString()}`;
    historyList.appendChild(div);
  });
}

function sameDay(d1,d2){return d1.getDate()===d2.getDate() && d1.getMonth()===d2.getMonth() && d1.getFullYear()===d2.getFullYear();}
function sameWeek(d1,d2){const week1=Math.floor(d1.getDate()/7); const week2=Math.floor(d2.getDate()/7); return sameDay(d1,d2)||week1===week2 && d1.getMonth()===d2.getMonth();}
function sameMonth(d1,d2){return d1.getMonth()===d2.getMonth() && d1.getFullYear()===d2.getFullYear();}