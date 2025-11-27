const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3002;  // Puerto del backend (diferente al de React, que es 3000)

// Middleware
app.use(cors());  // Permite conexiones desde React
app.use(bodyParser.json({ limit: '10mb' }));  // Para manejar base64 grandes

// Conexión a MySQL (ajusta usuario/contraseña si es necesario; por defecto en XAMPP es root sin contraseña)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',  // Cambia si tienes contraseña en XAMPP
  database: 'pokedex_db'
});

db.connect((err) => {
  if (err) throw err;
  console.log('Conectado a MySQL');
});

// Rutas CRUD para Pokémon

// Obtener todos los Pokémon
app.get('/api/pokemons', (req, res) => {
  db.query('SELECT * FROM pokemons', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Agregar un Pokémon
app.post('/api/pokemons', (req, res) => {
  const { nombre, imagen, tipo, localizacion } = req.body;
  db.query('INSERT INTO pokemons (nombre, imagen, tipo, localizacion) VALUES (?, ?, ?, ?)', 
    [nombre, imagen, tipo, localizacion], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId });
  });
});

// Actualizar un Pokémon
app.put('/api/pokemons/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, imagen, tipo, localizacion } = req.body;
  db.query('UPDATE pokemons SET nombre = ?, imagen = ?, tipo = ?, localizacion = ? WHERE id = ?', 
    [nombre, imagen, tipo, localizacion, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Pokémon actualizado' });
  });
});

// Eliminar un Pokémon
app.delete('/api/pokemons/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM pokemons WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Pokémon eliminado' });
  });
});

// Rutas CRUD para el carrito de compras (cart_items)

// Obtener todos los items del carrito (con JOIN para incluir datos del Pokémon)
app.get('/api/cart', (req, res) => {
  const query = `
    SELECT cart_items.id, cart_items.pokemon_id, cart_items.color, cart_items.added_at,
           pokemons.nombre, pokemons.imagen, pokemons.tipo, pokemons.localizacion
    FROM cart_items
    JOIN pokemons ON cart_items.pokemon_id = pokemons.id
    ORDER BY cart_items.added_at DESC
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Agregar un item al carrito
app.post('/api/cart', (req, res) => {
  const { pokemon_id, color } = req.body;
  if (!pokemon_id || !color) {
    return res.status(400).json({ error: 'pokemon_id y color son requeridos' });
  }
  db.query('INSERT INTO cart_items (pokemon_id, color) VALUES (?, ?)', 
    [pokemon_id, color], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, message: 'Item agregado al carrito' });
  });
});

// Eliminar un item del carrito
app.delete('/api/cart/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM cart_items WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Item eliminado del carrito' });
  });
});

// Ruta para verificar estado de conexión a la DB
app.get('/api/health', (req, res) => {
  db.query('SELECT 1', (err) => {
    if (err) {
      return res.status(500).json({ status: 'error', message: 'Sin conexión a la base de datos' });
    }
    res.json({ status: 'success', message: 'Conectado a la base de datos' });
  });
});

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});