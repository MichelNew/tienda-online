const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const dataPath = path.join(__dirname, 'data', 'productos.json');

// Obtener todos los productos
app.get('/api/productos', (req, res) => {
  fs.readFile(dataPath, 'utf8', (err, data) => {
    if (err) return res.status(500).send('Error al leer datos');
    res.json(JSON.parse(data));
  });
});

// Agregar producto
app.post('/api/productos', (req, res) => {
  const nuevoProducto = req.body;
  fs.readFile(dataPath, 'utf8', (err, data) => {
    if (err) return res.status(500).send('Error al leer datos');

    const productos = JSON.parse(data);
    nuevoProducto.id = Date.now();
    productos.push(nuevoProducto);

    fs.writeFile(dataPath, JSON.stringify(productos, null, 2), err => {
      if (err) return res.status(500).send('Error al guardar producto');
      res.status(201).json(nuevoProducto);
    });
  });
});

// Editar producto
app.put('/api/productos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const productoEditado = req.body;

  fs.readFile(dataPath, 'utf8', (err, data) => {
    if (err) return res.status(500).send('Error al leer datos');

    let productos = JSON.parse(data);
    const index = productos.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).send('Producto no encontrado');

    productos[index] = { ...productos[index], ...productoEditado };

    fs.writeFile(dataPath, JSON.stringify(productos, null, 2), err => {
      if (err) return res.status(500).send('Error al guardar cambios');
      res.json(productos[index]);
    });
  });
});

// Eliminar producto
app.delete('/api/productos/:id', (req, res) => {
  const id = parseInt(req.params.id);

  fs.readFile(dataPath, 'utf8', (err, data) => {
    if (err) return res.status(500).send('Error al leer datos');

    let productos = JSON.parse(data);
    productos = productos.filter(p => p.id !== id);

    fs.writeFile(dataPath, JSON.stringify(productos, null, 2), err => {
      if (err) return res.status(500).send('Error al eliminar producto');
      res.sendStatus(204);
    });
  });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
