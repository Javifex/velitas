const twoDigits = value => String(value).padStart(2, '0');

export function dateKey(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0');
  return `${year}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

export function moveMonth(month, offset) {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export function calendarMonth(orders, month) {
  const first = new Date(`${month}-01T00:00:00Z`);
  const start = (first.getUTCDay() + 6) % 7;
  first.setUTCMonth(first.getUTCMonth() + 1, 0);
  const days = first.getUTCDate();
  const byDate = new Map();
  for (const order of orders) {
    if (!order.dueDate.startsWith(`${month}-`)) continue;
    if (!byDate.has(order.dueDate)) byDate.set(order.dueDate, []);
    byDate.get(order.dueDate).push(order);
  }

  const weeks = Math.ceil((start + days) / 7);
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const day = index - start + 1;
    if (day < 1 || day > days) return null;
    const date = `${month}-${twoDigits(day)}`;
    return { date, orders: byDate.get(date) ?? [] };
  });
}
