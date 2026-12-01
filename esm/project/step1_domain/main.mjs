// Крок 1. Предметну логіку винесено в domain.mjs.
import { createServer } from "node:http";
// Імпорт простору імен: усі експорти domain.mjs як один об'єкт,
// тому виклики domain.calculateTotal(...) такі самі, як на лекції.
// Розширення .mjs у відносному шляху обов'язкове.
import * as domain from "./domain.mjs";

const config = Object.freeze({
  baseCurrency: "USD",
  currency: "UAH"
});

function createExchange({ baseUrl }) {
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

const order = {
  Electronics: [
    { name: "Laptop", price: 1500 },
    { name: "Mouse", price: 100 }
  ],
  Accessories: [{ name: "Cable", price: 20 }]
};

const server = createServer((request, response) => {
  response.setHeader("Connection", "close");
  if (request.url !== "/rates") {
    response.writeHead(404, { "Content-Type": "application/json" });
    return response.end('{"error":"Not found"}');
  }
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end('{"rates":{"UAH":42.5}}');
});

async function startServer() {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  return "http://127.0.0.1:" + server.address().port;
}

async function stopServer() {
  await new Promise(resolve => server.close(resolve));
}

async function main() {
  const baseUrl = await startServer();
  try {
    const result = domain.calculateTotal(order);
    domain.validateExpenses(result.expenses);
    const exchange = createExchange({ baseUrl });
    const rate = await exchange.getRate(config.currency);
    console.log("Сума " + config.baseCurrency + ":", result.total);
    console.log("Сума " + config.currency + ":", result.total * rate);
  } finally {
    await stopServer();
  }
}

main().catch(error => {
  console.error("Помилка:", error.message);
  process.exitCode = 1;
});
