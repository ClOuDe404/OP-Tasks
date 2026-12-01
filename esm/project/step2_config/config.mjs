// Налаштування запуску, а не формули. Щоб показувати ціну в євро,
// достатньо змінити цей файл; domain.mjs при цьому не змінюється.
// Object.freeze не дає випадково перезаписати налаштування.
export default Object.freeze({
  baseCurrency: "USD",
  currency: "UAH"
});
