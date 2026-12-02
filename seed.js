require('dotenv').config();
const { MongoClient } = require('mongodb');

const pizzas = [
  ['Milenium', ['Peperoni', 'Champiñón', 'Aceitunas']],
  ['Caprichosa Milenium', ['Jamón', 'Carne', 'Tomate', 'Cebolla', 'Locoto']],
  ['Jamón Tropical', ['Salsa muzzarela', 'Jamón']],
  ['Hawaiana', ['Jamón', 'Piña', 'Cereza']],
  ['Cuatro Estaciones', ['Jamón', 'Salame', 'Choclo']],
  ['Criolla', ['Carne', 'Cebolla', 'Aceitunas', 'Tomate', 'Locoto']],
  ['Carnívora', ['Jamón', 'Tocino', 'Salchicha', 'Carne de res']],
  ['Fugazza', ['Cebolla blanca', 'Aceite de oliva']],
  ['Vegetariana', ['Cebolla', 'Tomate', 'Pimentón', 'Aceitunas', 'Champiñón']],
  ['Napolitana', ['Jamón', 'Tomate']],
  ['Calzone Clásica', ['Jamón', 'Champiñones']],
  ['Calabreza', ['Peperoni', 'Cebolla', 'Tomate', 'Pimentón']],
  ['Jalapeño', ['Salame', 'Carne', 'Cebolla', 'Jalapeño']],
  ['Barbecue', ['Carne', 'Salsa barbecue', 'Pimentón morrón', 'Tomate', 'Cebolla']],
  ['Milan Especial', ['Jamón', 'Peperoni', 'Champiñones']]
].map(([nombre, ingredientes], i) => ({ numero: i + 1, nombre, ingredientes, disponible: true }));

const tamanos = [
  ['Personal', 1, 25], ['Pequeña', 4, 50], ['Mediana', 6, 70], ['Grande', 8, 80],
  ['Familiar', 10, 95], ['Super', 12, 110], ['Jumbo', 14, 185], ['Interminable', 16, 210]
].map(([nombre, porciones, precio]) => ({ nombre, porciones, precio, activo: true }));

const bebidas = [
  ['Café', 'Caliente', 'Taza', 5], ['Mates', 'Caliente', 'Taza', 5], ['Té', 'Caliente', 'Taza', 5],
  ['Gaseosa 2 litros', 'Gaseosa', '2 L', 20], ['Gaseosa 1.5 litros', 'Gaseosa', '1.5 L', 15],
  ['Gaseosa popular', 'Gaseosa', 'Popular', 8], ['Gaseosa personal', 'Gaseosa', 'Personal', 3],
  ['Jugo Frutal y del Valle', 'Jugo', '1 L', 18]
].map(([nombre, categoria, presentacion, precio]) => ({ nombre, categoria, presentacion, precio, disponible: true }));

const promociones = [
  ['2 Medianas', 135], ['2 Grandes', 150], ['2 Familiares', 180], ['2 Super', 210]
].map(([nombre, precio]) => ({ nombre, descripcion: nombre + ' a solo Bs. ' + precio, precio, dias: ['Martes', 'Jueves'], incluye: 'Coca-Cola', activo: true }));

(async () => {
  const c = new MongoClient(process.env.MONGODB_URI);
  await c.connect();
  const db = c.db(process.env.DB_NAME || 'pizzeria');
  for (const [n, d] of Object.entries({ pizzas, tamanos, bebidas, promociones })) {
    await db.collection(n).deleteMany({});
    await db.collection(n).insertMany(d);
    console.log('✔', n, d.length, 'documentos');
  }
  await db.createCollection('pedidos').catch(() => {});
  console.log('✔ pedidos lista');
  await c.close();
})();
