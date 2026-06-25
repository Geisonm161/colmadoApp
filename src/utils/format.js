export const money = (value) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(Number(value || 0));

export const date = (value) => (value ? new Date(value).toLocaleDateString('es-DO') : '-');
