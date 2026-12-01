// Робота з мережею: запит до сервісу курсів, перевірка статусу,
// читання JSON і перевірка, що курс є скінченним додатним числом.
// Модуль не читає config.mjs сам: адресу явно передають у фабрику,
// тому залежність видно прямо у виклику createExchange({ baseUrl }).
export default function createExchange({ baseUrl }) {
  return {
    async getRate(currency) {
      const response = await fetch(baseUrl + "/rates", {
        signal: AbortSignal.timeout(2000)
      });
      if (!response.ok) throw new Error("HTTP " + response.status);

      const data = await response.json();
      if (!data || !data.rates || typeof data.rates !== "object" ||
          Array.isArray(data.rates)) {
        throw new TypeError("У відповіді немає об'єкта rates");
      }
      const rate = data.rates[currency];
      if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
        throw new TypeError("Некоректний курс " + currency);
      }
      return rate;
    }
  };
}
