const categorias = document.querySelectorAll('#categorias li');
const productosContainer = document.getElementById('productos-container');
const modoBtn = document.getElementById('modo-btn');
const buscador = document.getElementById('buscador');

const modal = document.getElementById('modal');
const modalNombre = document.getElementById('modal-nombre');
const modalPrecio = document.getElementById('modal-precio');
const modalImagen = document.getElementById('modal-imagen');
const modalGuardar = document.getElementById('modal-guardar');
const modalCancelar = document.getElementById('modal-cancelar');

let productos = [];
let categoriaActiva = null;

// Modo claro/oscuro
modoBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  modoBtn.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
});

// Cargar productos
fetch('/api/productos')
  .then(res => res.json())
  .then(data => {
    productos = data;
    mostrarProductos(productos);
  });

// Mostrar productos
function mostrarProductos(lista) {
  productosContainer.innerHTML = '';

  // Botón agregar
  if (categoriaActiva) {
    const agregarBtn = document.createElement('button');
    agregarBtn.textContent = `➕ Agregar producto a ${categoriaActiva}`;
    agregarBtn.classList.add('agregar-btn');
    agregarBtn.onclick = () => abrirModal();
    productosContainer.appendChild(agregarBtn);
  }

  lista.forEach(p => {
    const card = document.createElement('div');
    card.classList.add('product-card');
    card.innerHTML = `
      <img src="${p.imagen}" alt="${p.nombre}">
      <h3>${p.nombre}</h3>
      <p>$${p.precio}</p>
      <button onclick="editarProducto(${p.id})">✏️</button>
      <button onclick="eliminarProducto(${p.id})">🗑️</button>
    `;
    productosContainer.appendChild(card);
  });
}

// Filtrar por categoría
categorias.forEach(cat => {
  cat.addEventListener('click', () => {
    categoriaActiva = cat.dataset.categoria;
    categorias.forEach(c => c.classList.remove('active'));
    cat.classList.add('active');
    const filtro = productos.filter(p => p.categoria === categoriaActiva);
    mostrarProductos(filtro);
  });
});

// Buscador
buscador.addEventListener('input', () => {
  const filtro = productos.filter(p =>
    p.nombre.toLowerCase().includes(buscador.value.toLowerCase())
  );
  mostrarProductos(filtro);
});

// Modal funciones
function abrirModal() {
  modal.style.display = 'flex';
}

function cerrarModal() {
  modal.style.display = 'none';
  modalNombre.value = '';
  modalPrecio.value = '';
  modalImagen.value = '';
}

modalCancelar.addEventListener('click', cerrarModal);

modalGuardar.addEventListener('click', () => {
  const nombre = modalNombre.value.trim();
  const precio = parseFloat(modalPrecio.value);
  const imagen = modalImagen.value.trim();
  if (!nombre || !precio || !imagen) return alert('Completa todos los campos');

  fetch('/api/productos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, precio, imagen, categoria: categoriaActiva })
  })
    .then(res => res.json())
    .then(nuevo => {
      productos.push(nuevo);
      const filtro = productos.filter(p => p.categoria === categoriaActiva);
      mostrarProductos(filtro);
      cerrarModal();
    });
});

// CRUD
function eliminarProducto(id) {
  fetch(`/api/productos/${id}`, { method: 'DELETE' })
    .then(() => {
      productos = productos.filter(p => p.id !== id);
      const filtro = categoriaActiva
        ? productos.filter(p => p.categoria === categoriaActiva)
        : productos;
      mostrarProductos(filtro);
    });
}

function editarProducto(id) {
  const producto = productos.find(p => p.id === id);
  const nombre = prompt('Nuevo nombre:', producto.nombre);
  const precio = prompt('Nuevo precio:', producto.precio);
  if (!nombre || !precio) return;

  fetch(`/api/productos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, precio: parseFloat(precio) })
  })
    .then(res => res.json())
    .then(actualizado => {
      const index = productos.findIndex(p => p.id === id);
      productos[index] = actualizado;
      const filtro = categoriaActiva
        ? productos.filter(p => p.categoria === categoriaActiva)
        : productos;
      mostrarProductos(filtro);
    });
}
