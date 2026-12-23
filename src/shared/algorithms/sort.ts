// Algoritmos de ordenamiento (Unidad 2 · épica E4).
// Todos reciben una función de comparación, igual que Array.prototype.sort:
//   compare(a, b) < 0  → a va antes que b
//   compare(a, b) > 0  → b va antes que a
//   compare(a, b) = 0  → da igual
// Y todos devuelven un arreglo NUEVO: no modifican el original.

export type Compare<T> = (a: T, b: T) => number;

/**
 * EJEMPLO RESUELTO · Burbuja. O(n²). Sirve como línea base en el benchmark (H4.3).
 * Recorre el arreglo intercambiando vecinos desordenados; si en una pasada no hubo
 * intercambios, ya está ordenado y se detiene antes.
 */
export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (compare(result[i] as T, result[i + 1] as T) > 0) {
        [result[i], result[i + 1]] = [result[i + 1] as T, result[i] as T];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

/** Historia H4.1 · Mergesort. O(n log n) y estable. */
export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid), compare);
  const right = mergeSort(items.slice(mid), compare);

  const merged: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    const leftItem = left[i] as T;
    const rightItem = right[j] as T;
    if (compare(leftItem, rightItem) <= 0) {
      merged.push(leftItem);
      i++;
    } else {
      merged.push(rightItem);
      j++;
    }
  }

  while (i < left.length) {
    merged.push(left[i++] as T);
  }
  while (j < right.length) {
    merged.push(right[j++] as T);
  }

  return merged;
}

/** Historia H4.1 · Quicksort. O(n log n) en promedio, con partición de 3 vías. */
export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const pivot = items[Math.floor(items.length / 2)] as T;
  const less: T[] = [];
  const equal: T[] = [];
  const greater: T[] = [];

  for (const item of items) {
    const cmp = compare(item, pivot);
    if (cmp < 0) {
      less.push(item);
    } else if (cmp > 0) {
      greater.push(item);
    } else {
      equal.push(item);
    }
  }

  return [...quickSort(less, compare), ...equal, ...quickSort(greater, compare)];
}
