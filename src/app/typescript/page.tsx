"use client";

import testData from "@/lib/data.json";
import { useMemo } from "react";
import Link from "next/link";

type Product = {
  id: string;
  name: string;
  price: number;
};
type Order = {
  id: string;
  productId: string;
  date: string;
};

function TypeScriptPage() {
  const products: Product[] = testData.products;
  const orders: Order[] = testData.orders;

  const productsMap = useMemo(
    () => new Map(products.map((el) => [el.id, el])),
    [products],
  );

  console.log("products", products);
  console.log("orders", orders);

  return (
    <div>
      <nav>
        <Link
          href="/typescript/test"
          title="test"
          className="text-[#F5F5F0] hover:opacity-80 transition-opacity"
        >
          test
        </Link>
      </nav>
      <div className="p-4">
        <h1 className="m-4">new Map() и его применение для поиска O(1)</h1>
        <p className="m-4">
          в данном примере поиск идет по двум масивом даныих в однолм 5000
          обьектов в другом 20 (оптимизировано через useMemo самая дорогая
          операция создания new Map())
        </p>
        <h2 className="m-4">Последние заказы:</h2>
        <ul>
          {orders.map((el) => (
            <li className="p-2" key={el.id}>
              Заказ {el.id} --- {productsMap.get(el.productId)?.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default TypeScriptPage;
