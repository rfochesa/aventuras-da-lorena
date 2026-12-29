// Cria elementos de tela com texto seguro: el('button.grande', { onclick }, 'Jogar')
export function el(spec, props = {}, ...children) {
  const [tag, ...classes] = spec.split('.');
  const node = document.createElement(tag || 'div');
  if (classes.length) node.className = classes.join(' ');
  Object.assign(node, props);
  node.append(...children.filter((c) => c != null));
  return node;
}

export function icon(name) {
  const paths = {
    som: '<path d="M4 9.5v5h3.6L13 19V5L7.6 9.5z" fill="currentColor"/><path d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.2a8.2 8.2 0 0 1 0 11.6"/>',
    mudo: '<path d="M4 9.5v5h3.6L13 19V5L7.6 9.5z" fill="currentColor"/><path d="m16.5 9.5 5 5m0-5-5 5"/>',
    voltar: '<path d="M14.5 5 7.5 12l7 7"/>',
    apito: '<path d="M3 9h9.5l7-2.6V11h-3.4A6 6 0 1 1 5 13.4L3 13z" fill="currentColor" stroke-width="1.6"/><circle cx="10.4" cy="14.2" r="2.1" fill="#fff6e2" stroke="none"/><path d="M8 5.5V3M12 5.5l1-2.4M4.5 6 3.4 3.9"/>',
    cercado: '<path d="M5 5v15M12 5v15M19 5v15M2.5 10h19M2.5 15.5h19" stroke-width="2.6"/>',
    jogar: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    certo: '<path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="3.2"/>',
    cadeado: '<rect x="5" y="11" width="14" height="9.5" rx="2.4" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    botao: '<circle cx="12" cy="12" r="10" fill="#e5398d" stroke="#7d1450" stroke-width="1.8"/><circle cx="12" cy="12" r="6.9" fill="#f763aa" stroke="#b3226d" stroke-width="1.3"/><g fill="#5c0d3a" stroke="none"><circle cx="9.8" cy="9.8" r="1.35"/><circle cx="14.2" cy="9.8" r="1.35"/><circle cx="9.8" cy="14.2" r="1.35"/><circle cx="14.2" cy="14.2" r="1.35"/></g>',
  };
  const span = el('span.icone', { ariaHidden: 'true' });
  span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  return span;
}
