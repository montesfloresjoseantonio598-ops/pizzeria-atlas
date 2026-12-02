require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const COLS = ['pizzas', 'tamanos', 'bebidas', 'promociones', 'pedidos'];
const app = express();
app.use(express.json());
app.use(express.static('public'));

const client = new MongoClient(process.env.MONGODB_URI);
let db;

const ok = (req, res, next) => COLS.includes(req.params.col) ? next() : res.status(404).json({ error: 'Colección no válida' });
const oid = id => { try { return new ObjectId(id); } catch { return null; } };

// READ (todos)
app.get('/api/:col', ok, async (req, res) => {
  try { res.json(await db.collection(req.params.col).find().sort({ _id: 1 }).toArray()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
// CREATE
app.post('/api/:col', ok, async (req, res) => {
  try {
    const doc = { ...req.body }; delete doc._id;
    if (req.params.col === 'pedidos') doc.fecha = new Date();
    const r = await db.collection(req.params.col).insertOne(doc);
    res.status(201).json({ _id: r.insertedId, ...doc });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
// UPDATE
app.put('/api/:col/:id', ok, async (req, res) => {
  try {
    const _id = oid(req.params.id); if (!_id) return res.status(400).json({ error: 'ID inválido' });
    const doc = { ...req.body }; delete doc._id;
    const r = await db.collection(req.params.col).updateOne({ _id }, { $set: doc });
    res.json({ modificados: r.modifiedCount });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
// DELETE
app.delete('/api/:col/:id', ok, async (req, res) => {
  try {
    const _id = oid(req.params.id); if (!_id) return res.status(400).json({ error: 'ID inválido' });
    const r = await db.collection(req.params.col).deleteOne({ _id });
    res.json({ eliminados: r.deletedCount });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

client.connect().then(() => {
  db = client.db(process.env.DB_NAME || 'pizzeria');
  console.log('✔ Conectado a MongoDB Atlas, base:', db.databaseName);
  app.listen(process.env.PORT || 3000, () => console.log('Abre http://localhost:' + (process.env.PORT || 3000)));
}).catch(e => { console.error('✘ Error de conexión:', e.message); process.exit(1); });
