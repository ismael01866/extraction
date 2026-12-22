type Subscription = {
  observer: MutationObserver;
  listeners: Map<Element, Set<() => void>>;
  notify: (records: MutationRecord[]) => void;
};

const subscriptions = new WeakMap<Document, Subscription>();
const options = { attributes: true, attributeFilter: ['class', 'style'] };

export function observeStickyAncestors(element: HTMLElement, onChange: () => void) {
  if (typeof MutationObserver === 'undefined') return () => {};

  const document = element.ownerDocument;
  let subscription = subscriptions.get(document);

  if (!subscription) {
    const listeners = new Map<Element, Set<() => void>>();
    const notify = (records: MutationRecord[]) => {
      const callbacks = new Set<() => void>();
      records.forEach((record) => {
        listeners.get(record.target as Element)?.forEach((callback) => callbacks.add(callback));
      });
      callbacks.forEach((callback) => callback());
    };
    subscription = { observer: new MutationObserver(notify), listeners, notify };
    subscriptions.set(document, subscription);
  }

  const current = subscription;
  const ancestors: Element[] = [];
  let ancestor: Element | null = element;
  while (ancestor) {
    ancestors.push(ancestor);
    let listeners = current.listeners.get(ancestor);
    if (!listeners) {
      listeners = new Set();
      current.listeners.set(ancestor, listeners);
      current.observer.observe(ancestor, options);
    }
    listeners.add(onChange);
    ancestor = ancestor.parentElement;
  }

  return () => {
    let removed = false;
    ancestors.forEach((node) => {
      const listeners = current.listeners.get(node);
      if (!listeners) return;
      listeners.delete(onChange);
      if (!listeners.size) {
        current.listeners.delete(node);
        removed = true;
      }
    });

    if (removed) {
      const pending = current.observer.takeRecords();
      current.observer.disconnect();
      current.listeners.forEach((_, node) => current.observer.observe(node, options));
      current.notify(pending);
    }
    if (!current.listeners.size) subscriptions.delete(document);
  };
}
