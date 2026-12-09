// src/lib/generate-json.js
const fs = require("fs");
const path = require("path");

// 1. генерируем 5000 статичных товаров
const products = Array.from({ length: 5000 }, (_, index) => ({
  id: `prod_${index}`,
  name: `Смартфон модель №${index}`,
  price: Math.floor(Math.random() * 1000) + 100,
}));

// 2. Генерируем 20 заказов, привязанных к этим товарам
const orders = Array.from({ length: 20 }, (_, index) => ({
  id: `order_${index}`,
  productId: `prod_${Math.floor(Math.random() * 5000)}`,
  date: "07.07.2026",
}));

const finalData = { products, orders };

fs.writeFileSync(
  path.join(__dirname, "data.json"),
  JSON.stringify(finalData, null, 2), // null, 2 — чтобы файл был красивым и читаемым
);

console.log("✅ Файл data.json успешно создан с 5000 товаров и 20 заказами!");
