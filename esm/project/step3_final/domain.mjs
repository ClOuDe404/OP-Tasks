// Предметна логіка магазину: правила підрахунку й перевірки.
// Нічого не знає про HTTP, адресу сервера чи курс валют.

// Внутрішня константа: без export, тому ззовні модуля її не видно.
const MAX_PURCHASE_AMOUNT = 5000;

// Публічний інтерфейс модуля: три іменовані експорти.
export function calculateSubtotal(items) {
  return items.reduce((sum, item) => {
    if (typeof item.price !== "number" || !Number.isFinite(item.price) || item.price < 0) {
      throw new TypeError("Некоректна ціна товару");
    }
    return sum + item.price;
  }, 0);
}

export function calculateTotal(order) {
  const expenses = Object.entries(order).map(([group, items]) => ({
    group,
    subtotal: calculateSubtotal(items)
  }));
  return {
    expenses,
    total: expenses.reduce((sum, item) => sum + item.subtotal, 0)
  };
}

export function validateExpenses(expenses) {
  for (const expense of expenses) {
    if (expense.subtotal > MAX_PURCHASE_AMOUNT) {
      throw new RangeError("Перевищено ліміт для групи " + expense.group);
    }
  }
}
