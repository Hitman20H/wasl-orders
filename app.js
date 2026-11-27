const searchinput = document.getElementById('searchinput');
const sortdatebtn = document.getElementById('sortdatebtn');
const sortamountbtn= document.getElementById('sortamountbtn');
const statusbox = document.getElementById('statusbox');
const ordershow = document.getElementById('ordershow');
const tablebody = document.getElementById('tablebody');
const cardgrid = document.getElementById('cardgrid');

let orders = [];
let sortby = 'date';
let sortdesc = true;

async function loadorder(){
    ordershow.classList.add('hidden');
    statusbox.classList.remove('hidden');
    statusbox.textContent = 'جاري تحميل الطلبات...';
    try {
          await new Promise((resolve) => setTimeout(resolve , 1000));
          const res = await fetch('./orders.json')
          if(!res.ok) throw new Error();
          orders = await res.json();
          render();
    } catch{
        statusbox.innerHTML =
        `<p>حدث خطأ أثناء تحميل الطلبات</p>
        <button onclick="loadorder()">إعادةالمحاولة</button>
        `;
    }
}
function render(){
    if (orders.length === 0) return;
    const keyword = searchinput.value.trim().toLowerCase();
    const result = orders
    .filter((item) => item.customer.toLowerCase().startsWith(keyword))
    .sort((a,b) =>{
        const diff = sortby ==='date'
            ?new Date(a.date) - new Date(b.date)
            :a.amount - b.amount;
        return sortdesc ? -diff : diff;
    });
    if(result.length === 0) {
        ordershow.classList.add('hidden');
        statusbox.classList.remove('hidden');
        statusbox.textContent ='لا توجد طلبات مطابقة لبحثك.';
        return;
    }

    statusbox.classList.add('hidden');
    ordershow.classList.remove('hidden');

    tablebody.innerHTML = result.map((order) => `
    <tr>
      <td>${order.id}</td>
      <td>${order.customer}</td>
      <td>${order.amount} ر.ي</td>
      <td>${order.date}</td>
      <td><span class="badge ${getBadgeClass(order.status)}">${order.status}</span></td>
    </tr>
  `).join('');

  cardgrid.innerHTML = result.map((order) => `
    <div class="order-card">
      <div>
        <strong>${order.customer}</strong>
        <small>${order.id} • ${order.date}</small>
      </div>
      <div class="card-left">
        <span class="badge ${getBadgeClass(order.status)}">${order.status}</span>
        <div><strong>${order.amount} ر.ي</strong></div>
      </div>
    </div>
  `).join('');

}
function getBadgeClass(status) {
  if (status === 'جديد') return 'new';
  if (status === 'في الطريق') return 'transit';
  return 'delivered';
}

function toggleSort(type){
    if (orders.length === 0) return;
    if(sortby === type){
        sortdesc = !sortdesc;
    }else {
        sortby = type;
        sortdesc = true;
    }
    sortdatebtn.classList.toggle('active', type === 'date');
    sortamountbtn.classList.toggle('active', type === 'amount');
    render();
}

searchinput.addEventListener('input',render);
sortdatebtn.addEventListener('click', () => toggleSort('date'));
sortamountbtn.addEventListener('click', () => toggleSort('amount'));

loadorder();



