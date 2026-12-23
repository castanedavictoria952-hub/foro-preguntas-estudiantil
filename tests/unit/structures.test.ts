// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { Queue } from '../../src/shared/structures/queue.ts';
import { HashTable } from '../../src/shared/structures/hash-table.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('B');
    list.prepend('A');
    list.append('C');

    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['A', 'B', 'C']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);

    const removed = list.removeAt(1);

    expect(removed).toBe(20);
    expect(list.size).toBe(2);
    expect(list.toArray()).toEqual([10, 30]);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.toArray()).toEqual([]);

    list.append('uno');
    list.append('dos');
    expect(list.toArray()).toEqual(['uno', 'dos']);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    queue.enqueue('primero');
    queue.enqueue('segundo');
    queue.enqueue('tercero');

    expect(queue.peek()).toBe('primero');
    expect(queue.size).toBe(3);
    expect(queue.dequeue()).toBe('primero');
    expect(queue.dequeue()).toBe('segundo');
    expect(queue.dequeue()).toBe('tercero');
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.size).toBe(0);
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;

    for (let i = 0; i < total; i++) {
      queue.enqueue(i);
    }

    let ok = true;
    const start = performance.now();
    for (let i = 0; i < total; i++) {
      if (queue.dequeue() !== i) ok = false;
    }
    const elapsedMs = performance.now() - start;

    expect(ok).toBe(true);
    expect(queue.size).toBe(0);
    expect(elapsedMs).toBeLessThan(200);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>();
    table.set('pregunta:1', '¿Cómo funciona Git?');
    table.set('pregunta:2', '¿Qué es FIFO?');

    expect(table.size).toBe(2);
    expect(table.has('pregunta:1')).toBe(true);
    expect(table.get('pregunta:1')).toBe('¿Cómo funciona Git?');
    expect(table.get('pregunta:2')).toBe('¿Qué es FIFO?');
    expect(table.get('no-existe')).toBeUndefined();

    table.set('pregunta:1', '¿Cómo funciona Git y GitHub?');
    expect(table.size).toBe(2);
    expect(table.get('pregunta:1')).toBe('¿Cómo funciona Git y GitHub?');
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>(2);
    const keys = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

    keys.forEach((key, idx) => {
      table.set(key, idx * 10);
    });

    expect(table.size).toBe(keys.length);
    keys.forEach((key, idx) => {
      expect(table.get(key)).toBe(idx * 10);
    });

    expect(table.delete('c')).toBe(true);
    expect(table.has('c')).toBe(false);
    expect(table.size).toBe(keys.length - 1);
    expect(table.get('d')).toBe(30);
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>(8);

    for (let i = 0; i < 20; i++) {
      table.set(`clave-${i}`, i);
    }

    expect(table.size).toBe(20);
    for (let i = 0; i < 20; i++) {
      expect(table.get(`clave-${i}`)).toBe(i);
    }
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    const total = 10_000;

    for (let i = 0; i < total; i++) {
      table.set(`usuario:${i}`, i);
    }

    let ok = true;
    const start = performance.now();
    for (let i = 0; i < total; i++) {
      if (table.get(`usuario:${i}`) !== i) ok = false;
    }
    const elapsedMs = performance.now() - start;

    expect(ok).toBe(true);
    expect(table.size).toBe(total);
    expect(elapsedMs).toBeLessThan(200);
  });
});
