import { expect, test } from 'vitest';
import { createDinner, addPerson, removePerson, addLine, updateLine, removeLine, addPersonToLines, setPago, setModo, pagaTodo, trasCambio, cantidadAlMarcar, removePersonFromLines } from './dinner';

const base = () => addPerson(addPerson(createDinner('padillas'), 'Ana'), 'Bea'); // ids p1, p2

test('addPerson recorta, rechaza vacíos y duplicados, no muta', () => {
  const d0 = createDinner('padillas');
  const d1 = addPerson(d0, '  Jesús ');
  expect(d1.personas).toEqual([{ id: 'p1', nombre: 'Jesús' }]);
  expect(d0.personas).toEqual([]);
  expect(() => addPerson(d1, '   ')).toThrow(/nombre/);
  expect(() => addPerson(d1, 'jesus')).toThrow(/Ya hay/);
});

test('removePerson bloquea si está en un pedido y borra su pago', () => {
  let d = addLine(base(), { producto: 'Morcilla', precio: 650, cantidad: 1, personas: ['p1'] });
  expect(() => removePerson(d, 'p1')).toThrow(/Ana.*pedido/);
  d = removePerson(setPago(d, 'p2', 500), 'p2');
  expect(d.personas.map(p => p.nombre)).toEqual(['Ana']);
  expect(d.pagos).toEqual({});
});

test('addLine valida cantidad y personas', () => {
  const l = { producto: 'Morcilla', precio: 650, cantidad: 1, personas: ['p1'] };
  expect(() => addLine(base(), { ...l, cantidad: 0 })).toThrow(/cantidad/);
  expect(() => addLine(base(), { ...l, cantidad: 1.5 })).toThrow(/cantidad/);
  expect(() => addLine(base(), { ...l, personas: [] })).toThrow(/persona/);
  expect(() => addLine(base(), { ...l, personas: ['p99'] })).toThrow(/persona/);
  expect(addLine(base(), l).lineas[0]).toEqual({ id: 'l3', ...l });
});

test('addLine suma a la línea del mismo plato y grupo; otro grupo u otro precio es otra línea', () => {
  const l = { producto: 'Morcilla', precio: 650, cantidad: 1, personas: ['p1'] };
  let d = addLine(addLine(base(), l), l);
  expect(d.lineas).toEqual([{ id: 'l3', ...l, cantidad: 2 }]);
  // el mismo grupo marcado en otro orden sigue siendo el mismo grupo
  d = addLine(addLine(d, { ...l, personas: ['p1', 'p2'] }), { ...l, cantidad: 2, personas: ['p2', 'p1'] });
  expect(d.lineas.map(x => [x.personas, x.cantidad])).toEqual([[['p1'], 2], [['p1', 'p2'], 3]]);
  // si la carta cambió de precio, la línea nueva no se mezcla con la vieja
  expect(addLine(d, { ...l, precio: 700 }).lineas).toHaveLength(3);
});

test('updateLine, removeLine y addPersonToLines', () => {
  let d = addLine(base(), { producto: 'Patatas', precio: 400, cantidad: 1, personas: ['p1'] });
  d = updateLine(d, 'l3', { cantidad: 2 });
  expect(d.lineas[0].cantidad).toBe(2);
  // añadir a alguien suma una unidad; repetirlo no hace nada
  d = addPersonToLines(addPersonToLines(d, ['l3'], 'p2'), ['l3'], 'p2');
  expect(d.lineas[0]).toMatchObject({ personas: ['p1', 'p2'], cantidad: 3 });
  expect(() => updateLine(d, 'l3', { personas: [] })).toThrow(/persona/);
  expect(removeLine(d, 'l3').lineas).toEqual([]);
});

test('modo por defecto consumo; setModo lo cambia sin tocar pedido ni pagos', () => {
  const d = setPago(addLine(base(), { producto: 'Caña', precio: 200, cantidad: 2, personas: ['p1'] }), 'p1', 400);
  expect(d.modo).toBe('consumo');
  const e = setModo(d, 'igual');
  expect(e.modo).toBe('igual');
  expect(e.lineas).toEqual(d.lineas);
  expect(e.pagos).toEqual(d.pagos);
});

test('pagaTodo pone el total en una persona y borra lo que habían puesto las demás', () => {
  let d = addLine(base(), { producto: 'Caña', precio: 200, cantidad: 3, personas: ['p1', 'p2'] });
  d = setPago(setPago(d, 'p1', 100), 'p2', 250);
  expect(pagaTodo(d, 'p2').pagos).toEqual({ p2: 600 });
  expect(() => pagaTodo(d, 'p99')).toThrow(/persona/);
});

test('trasCambio: borrar se puede deshacer; cualquier otro cambio anula el deshacer pendiente', () => {
  const antes = addLine(base(), { producto: 'Morcilla', precio: 650, cantidad: 1, personas: ['p1'] });
  const borrado = trasCambio(null, antes, 'Borrado: 1 × Morcilla');
  expect(borrado).toEqual({ n: 1, texto: 'Borrado: 1 × Morcilla', antes });
  // apuntar un pago después: deshacer ya no puede devolver la cena de antes y perder el pago
  expect(trasCambio(borrado, removeLine(antes, 'l3'))).toBeNull();
  // un segundo borrado sustituye al primero con otro número, para que el aviso vuelva a salir
  expect(trasCambio(borrado, antes, 'Quitaste a Bea')?.n).toBe(2);
});

test('cantidadAlMarcar: cada persona marcada suma uno, desmarcar resta, nunca menos de 1', () => {
  expect(cantidadAlMarcar(1, 0, 1)).toBe(1); // la primera ya cuenta en el 1 inicial
  expect(cantidadAlMarcar(1, 1, 2)).toBe(2);
  expect(cantidadAlMarcar(2, 2, 1)).toBe(1);
  expect(cantidadAlMarcar(1, 1, 0)).toBe(1);
  expect(cantidadAlMarcar(1, 0, 4)).toBe(4); // botón Todos con 4 personas
  expect(cantidadAlMarcar(5, 2, 3)).toBe(6); // lo subido a mano con + se conserva
});

test('removePersonFromLines quita a alguien y su unidad; no deja una línea sin nadie', () => {
  let d = addLine(base(), { producto: 'Morcilla', precio: 650, cantidad: 2, personas: ['p1', 'p2'] });
  d = addLine(d, { producto: 'Patatas', precio: 400, cantidad: 1, personas: ['p1', 'p2'] });
  d = removePersonFromLines(d, ['l3', 'l4'], 'p2');
  expect(d.lineas.map(l => [l.personas, l.cantidad])).toEqual([[['p1'], 1], [['p1'], 1]]); // nunca menos de 1
  expect(() => removePersonFromLines(d, ['l3'], 'p1')).toThrow(/única/);
});
