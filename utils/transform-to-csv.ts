export const transformToCSV = (data: object[]) => {
  if (data.length === 0) return "";

  // Заголовки - ключи первого объекта
  const headers = Object.keys(data[0]);

  // Обработка строк
  const csvRows = [
    headers.join(","), // заголовок
    ...data.map((row) =>
      headers
        .map(
          (field) =>
            `"${String(row[field as keyof typeof row]).replace(/"/g, '""')}"` // экранирование двойных кавычек
        )
        .join(",")
    ),
  ];

  return csvRows.join("\n");
};
