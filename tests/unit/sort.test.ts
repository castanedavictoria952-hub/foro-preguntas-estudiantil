// Pruebas de ordenamiento y búsqueda.
import { describe, expect, it } from 'vitest';
import { binarySearch } from '../../src/shared/algorithms/search.ts';
import { bubbleSort, mergeSort, quickSort } from '../../src/shared/algorithms/sort.ts';

const byNumber = (a: number, b: number) => a - b;

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('ordena objetos por cualquier criterio', () => {
    const people = [
      { name: 'Ana', age: 30 },
      { name: 'Luis', age: 21 },
    ];
    expect(bubbleSort(people, (a, b) => a.age - b.age).map((p) => p.name)).toEqual([
      'Luis',
      'Ana',
    ]);
  });
});

describe('mergeSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(mergeSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('es estable: los elementos iguales conservan su orden original', () => {
    const items = [
      { id: 1, key: 'b' },
      { id: 2, key: 'a' },
      { id: 3, key: 'b' },
      { id: 4, key: 'a' },
    ];
    const sorted = mergeSort(items, (a, b) => a.key.localeCompare(b.key));
    expect(sorted.filter((x) => x.key === 'b').map((x) => x.id)).toEqual([1, 3]);
    expect(sorted.filter((x) => x.key === 'a').map((x) => x.id)).toEqual([2, 4]);
  });

  it('da el mismo resultado que Array.prototype.sort con 10.000 números al azar', () => {
    const randoms = Array.from({ length: 10_000 }, (_, i) => ((i * 7919) % 100_003) - 50_000);
    const expected = [...randoms].sort(byNumber);
    expect(mergeSort(randoms, byNumber)).toEqual(expected);
  });
});

describe('quickSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(quickSort([15, -2, 8, 0, 4], byNumber)).toEqual([-2, 0, 4, 8, 15]);
  });

  it('no se degrada con un arreglo ya ordenado de 10.000 elementos', () => {
    const sortedInput = Array.from({ length: 10_000 }, (_, i) => i);
    expect(quickSort(sortedInput, byNumber)).toEqual(sortedInput);
  });
});

describe('binarySearch (H4.2)', () => {
  it('encuentra el índice de un elemento existente', () => {
    const sorted = [10, 20, 30, 40, 50];
    expect(binarySearch(sorted, 40, byNumber)).toBe(3);
  });

  it('devuelve -1 si el elemento no está', () => {
    const sorted = [10, 20, 30, 40, 50];
    expect(binarySearch(sorted, 99, byNumber)).toBe(-1);
  });
});