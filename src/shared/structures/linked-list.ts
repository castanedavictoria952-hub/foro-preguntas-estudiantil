type ListNode<T> = {
  value: T;
  prev: ListNode<T> | null;
  next: ListNode<T> | null;
};

export class DoublyLinkedList<T> {
  #head: ListNode<T> | null = null;
  #tail: ListNode<T> | null = null;
  #size = 0;

  append(value: T): void {
    const node: ListNode<T> = { value, prev: this.#tail, next: null };
    if (this.#tail === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      this.#tail.next = node;
      this.#tail = node;
    }
    this.#size++;
  }

  prepend(value: T): void {
    const node: ListNode<T> = { value, prev: null, next: this.#head };
    if (this.#head === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      this.#head.prev = node;
      this.#head = node;
    }
    this.#size++;
  }

  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.#size || this.#head === null) {
      return undefined;
    }

    let current: ListNode<T> | null = this.#head;
    for (let i = 0; i < index && current !== null; i++) {
      current = current.next;
    }
    if (current === null) return undefined;

    if (current.prev !== null) {
      current.prev.next = current.next;
    } else {
      this.#head = current.next;
    }

    if (current.next !== null) {
      current.next.prev = current.prev;
    } else {
      this.#tail = current.prev;
    }

    this.#size--;
    return current.value;
  }

  get size(): number {
    return this.#size;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.#head;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}
