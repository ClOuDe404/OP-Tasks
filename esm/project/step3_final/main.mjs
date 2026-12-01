// Крок 3 (фінал). Роботу з API винесено в exchange.mjs.
// main.mjs лише з'єднує модулі й запускає програму.
import { createServer } from "node:http";
import * as domain from "./domain.mjs";
import config from "./config.mjs";
import createExchange from "./exchange.mjs";

const order = {
  Electronics: [
    { name: "Laptop", price: 1500 },
    { name: "Mouse", price: 100 }
  ],
  Accessories: [{ name: "Cable", price: 20 }]
};

// Локальний сервер потрібен лише для демонстрації: він завжди
// повертає курс 42.5, тому результат не змінюється між запусками.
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
