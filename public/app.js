const CFG = {
  pizzas: [
    { n: 'numero', l: 'N°', t: 'number' }, { n: 'nombre', l: 'Nombre', t: 'text' },
    { n: 'ingredientes', l: 'Ingredientes (separados por coma)', t: 'list' },
    { n: 'disponible', l: 'Disponible', t: 'bool' }],
  tamanos: [
    { n: 'nombre', l: 'Nombre', t: 'text' }, { n: 'porciones', l: 'Porciones', t: 'number' },
    { n: 'precio', l: 'Precio (Bs.)', t: 'number' }, { n: 'activo', l: 'Activo', t: 'bool' }],
  bebidas: [
    { n: 'nombre', l: 'Nombre', t: 'combo', o: ['Café', 'Mates', 'Té', 'Coca-Cola', 'Fanta', 'Sprite', 'Jugo Frutal y del Valle'] },
    { n: 'categoria', l: 'Categoría', t: 'select', o: ['Caliente', 'Gaseosa', 'Jugo'] },
    { n: 'presentacion', l: 'Presentación', t: 'text' }, { n: 'precio', l: 'Precio (Bs.)', t: 'number' },
    { n: 'disponible', l: 'Disponible', t: 'bool' }],
  promociones: [
    { n: 'nombre', l: 'Nombre', t: 'text' }, { n: 'descripcion', l: 'Descripción', t: 'text' },
    { n: 'precio', l: 'Precio (Bs.)', t: 'number' }, { n: 'dias', l: 'Días (separados por coma)', t: 'list' },
    { n: 'incluye', l: 'Incluye', t: 'text' }, { n: 'activo', l: 'Activa', t: 'bool' }],
  pedidos: [
    { n: 'cliente', l: 'Cliente', t: 'text' }, { n: 'telefono', l: 'Teléfono', t: 'text' },
    { n: 'estado', l: 'Estado', t: 'select', o: ['Pendiente', 'En preparación', 'Entregado', 'Cancelado'] },
    { n: 'productos', l: 'Productos', t: 'items' }]
};

let col = 'pizzas', editId = null, datos = {}, cache = {};
const NOMBRES = { pizzas: 'Pizzas', tamanos: 'Tamaños', bebidas: 'Bebidas', promociones: 'Promociones', pedidos: 'Pedidos' };
const $ = s => document.querySelector(s);
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); };

async function api(method, url, body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Error');
  return j;
}

function tabs() {
  $('#tabs').innerHTML = Object.keys(CFG).map(c => `<button class="${c === col ? 'on' : ''}" onclick="ir('${c}')">${NOMBRES[c]}</button>`).join('');
}
async function ir(c) { col = c; editId = null; tabs(); await cargar(); }

async function cargar() {
  try {
    datos = await api('GET', '/api/' + col);
    if (col === 'pedidos') { cache.pizzas = await api('GET', '/api/pizzas'); cache.tamanos = await api('GET', '/api/tamanos'); }
    form(); lista();
  } catch (e) { toast('Error: ' + e.message); }
}

function fila(it = {}) {
  const p = (cache.pizzas || []).filter(x => x.disponible !== false), t = (cache.tamanos || []).filter(x => x.activo !== false);
  return `<div class="fila">
    <select class="ip">${p.map(x => `<option value="${x._id}" ${x._id === it.pizza_id ? 'selected' : ''}>${x.nombre}</option>`).join('')}</select>
    <select class="it">${t.map(x => `<option value="${x._id}" ${x._id === it.tamano_id ? 'selected' : ''}>${x.nombre} - Bs. ${x.precio}</option>`).join('')}</select>
    <input class="ic" type="number" min="1" value="${it.cantidad || 1}">
    <button type="button" class="del" onclick="this.parentNode.remove()">✕</button></div>`;
}
function addFila() { $('#filas').insertAdjacentHTML('beforeend', fila()); }

function form(doc = {}) {
  $('#formTitle').textContent = (editId ? 'Editar ' : 'Nuevo registro en ') + NOMBRES[col];
  $('#form').innerHTML = CFG[col].map(f => {
    const v = doc[f.n];
    if (f.t === 'bool') return `<label class="chk"><input type="checkbox" name="${f.n}" ${v === false ? '' : 'checked'}> ${f.l}</label>`;
    if (f.t === 'select') return `<label>${f.l}<select name="${f.n}">${f.o.map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
    if (f.t === 'items') return `<div class="full items"><b>${f.l}</b><div id="filas">${(doc.productos || [{}]).map(fila).join('')}</div>
      <button type="button" class="sec" onclick="addFila()">+ Agregar producto</button></div>`;
    if (f.t === 'combo') return `<label>${f.l}<input name="${f.n}" list="dl_${f.n}" value="${v ?? ''}" required><datalist id="dl_${f.n}">${f.o.map(o => `<option value="${o}">`).join('')}</datalist></label>`;
    const val = f.t === 'list' ? (v || []).join(', ') : (v ?? '');
    return `<label>${f.l}<input name="${f.n}" type="${f.t === 'number' ? 'number' : 'text'}" step="any" value="${String(val).replace(/"/g, '&quot;')}" required></label>`;
  }).join('') + `<div class="btns"><button class="ok">${editId ? 'Actualizar' : 'Guardar'}</button>
    ${editId ? '<button type="button" class="sec" onclick="ir(col)">Cancelar</button>' : ''}</div>`;
}

$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const o = {};
  for (const f of CFG[col]) {
    const el = e.target.elements[f.n];
    if (f.t === 'bool') o[f.n] = el.checked;
    else if (f.t === 'number') o[f.n] = Number(el.value);
    else if (f.t === 'list') o[f.n] = el.value.split(',').map(s => s.trim()).filter(Boolean);
    else if (f.t === 'items') {
      o.productos = [...document.querySelectorAll('#filas .fila')].map(r => {
        const p = cache.pizzas.find(x => x._id === r.querySelector('.ip').value), t = cache.tamanos.find(x => x._id === r.querySelector('.it').value), c = Number(r.querySelector('.ic').value) || 1;
        return { pizza_id: p._id, tamano_id: t._id, nombre: `${p.nombre} (${t.nombre})`, precio: t.precio, cantidad: c, subtotal: t.precio * c };
      });
      o.total = o.productos.reduce((s, x) => s + x.subtotal, 0);
    } else if (el) o[f.n] = el.value;
  }
  try {
    if (editId) { await api('PUT', `/api/${col}/${editId}`, o); toast('Registro actualizado'); }
    else { await api('POST', '/api/' + col, o); toast('Registro creado'); }
    editId = null; await cargar();
  } catch (er) { toast('Error: ' + er.message); }
});

function lista() {
  $('#listTitle').textContent = `${NOMBRES[col]} (${datos.length})`;
  const cols = CFG[col].filter(f => f.t !== 'items');
  const fmt = (f, d) => f.t === 'list' ? (d[f.n] || []).join(', ') : f.t === 'bool' ? (d[f.n] === false ? 'No' : 'Sí') : (d[f.n] ?? '');
  $('#tabla').innerHTML = `<tr>${cols.map(f => `<th>${f.l.split(' (')[0]}</th>`).join('')}${col === 'pedidos' ? '<th>Productos</th><th>Total</th>' : ''}<th>Acciones</th></tr>` +
    datos.map(d => `<tr>${cols.map(f => `<td>${fmt(f, d)}</td>`).join('')}` +
      (col === 'pedidos' ? `<td>${(d.productos || []).map(p => `${p.cantidad}× ${p.nombre}`).join('<br>')}</td><td>Bs. ${d.total}</td>` : '') +
      `<td><button class="edit" onclick="editar('${d._id}')">Editar</button> <button class="del" onclick="borrar('${d._id}')">Eliminar</button></td></tr>`).join('');
}
function editar(id) { editId = id; form(datos.find(d => d._id === id)); scrollTo(0, 0); }
async function borrar(id) {
  if (!confirm('¿Eliminar este registro de MongoDB Atlas?')) return;
  try { await api('DELETE', `/api/${col}/${id}`); toast('Registro eliminado'); await cargar(); } catch (e) { toast('Error: ' + e.message); }
}
tabs(); cargar();