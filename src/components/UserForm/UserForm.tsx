"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
// Импортируйте вашу функцию из того файла, где она лежит
import { createUser } from "@/lib/users";

interface UserFormData {
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string };
  };
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}

export default function UserForm() {
  // Достаем функцию reset для очистки полей
  const { register, handleSubmit, reset } = useForm<UserFormData>();

  // Добавляем состояния для лоадера и ошибок
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit: SubmitHandler<UserFormData> = async (data) => {
    setIsLoading(true);
    setError(null);

    try {
      // Вызываем вашу готовую API функцию и передаем собранный payload
      const response = await createUser(data);
      console.log("Пользователь успешно создан!", response);

      // Очищаем форму после успешного создания
      reset();
    } catch (err) {
      console.error("Ошибка создания:", err);
      setError("Не удалось создать пользователя. Проверьте данные.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 max-w-xl mx-auto p-4"
    >
      <h2 className="text-xl font-bold">Основные данные</h2>
      <input
        {...register("name", { required: true })}
        placeholder="Имя"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("username", { required: true })}
        placeholder="Никнейм"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("email", { required: true })}
        type="email"
        placeholder="Email"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("phone")}
        placeholder="Телефон"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("website")}
        placeholder="Веб-сайт"
        className="border p-2 text-gray-700"
      />

      <h2 className="text-xl font-bold mt-4">Адрес</h2>
      <input
        {...register("address.street")}
        placeholder="Улица"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("address.suite")}
        placeholder="Квартира / Офис"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("address.city")}
        placeholder="Город"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("address.zipcode")}
        placeholder="Индекс"
        className="border p-2 text-gray-700"
      />

      <div className="flex gap-2">
        <input
          {...register("address.geo.lat")}
          placeholder="Широта (lat)"
          className="border p-2 w-full text-gray-700"
        />
        <input
          {...register("address.geo.lng")}
          placeholder="Долгота (lng)"
          className="border p-2 w-full text-gray-700"
        />
      </div>

      <h2 className="text-xl font-bold mt-4">Компания</h2>
      <input
        {...register("company.name")}
        placeholder="Название"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("company.catchPhrase")}
        placeholder="Слоган"
        className="border p-2 text-gray-700"
      />
      <input
        {...register("company.bs")}
        placeholder="Бизнес-стратегия"
        className="border p-2 text-gray-700"
      />

      {/* Вывод ошибки, если бэкенд ответил отказом */}
      {error && <p className="text-red-500">{error}</p>}

      {/* Блокируем кнопку на время отправки запроса */}
      <button
        type="submit"
        disabled={isLoading}
        className="bg-blue-500 text-white p-2 rounded mt-4 disabled:bg-gray-400"
      >
        {isLoading ? "Создание..." : "Отправить"}
      </button>
    </form>
  );
}
