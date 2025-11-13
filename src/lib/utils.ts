export function formatBytes(bytes: number, decimals = 1): string {
  if (Number.isNaN(bytes) || bytes <= 0) {
    return "0 B";
  }

  const k = 1024;
  const dm = Math.max(decimals, 0);
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

type AnyFunction = (...args: unknown[]) => void;

export type DebouncedFunction<T extends AnyFunction> = ((
  ...args: Parameters<T>
) => void) & { cancel: () => void };

export function debounce<T extends AnyFunction>(
  fn: T,
  wait = 250
): DebouncedFunction<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  const debounced = (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      fn(...args);
    }, wait);
  };

  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = undefined;
    }
  };

  return debounced;
}

export function createDatasetId(file: File): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${file.name}-${Date.now()}`;
}

const FIRST_NAMES = [
  "Алексей",
  "Мария",
  "Иван",
  "Екатерина",
  "Сергей",
  "Анна",
  "Дмитрий",
  "Ольга",
  "Никита",
  "Анастасия",
];

const LAST_NAMES = [
  "Иванов",
  "Петров",
  "Сидоров",
  "Кузнецов",
  "Смирнова",
  "Васильева",
  "Морозова",
  "Лебедев",
  "Комаров",
  "Орлова",
];

const CITIES = [
  "Москва",
  "Санкт-Петербург",
  "Новосибирск",
  "Екатеринбург",
  "Казань",
  "Нижний-Новгород",
  "Самара",
  "Омск",
  "Уфа",
  "Красноярск",
];

function randomFrom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomAmount(): string {
  const amount = Math.random() * 10000;
  return amount.toFixed(2);
}

function randomDate(): string {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const randomOffset = Math.floor(Math.random() * 365 * day);
  return new Date(now - randomOffset).toISOString();
}

export function generateSampleCsv(rowCount = 5000): string {
  const headers = [
    "id",
    "firstName",
    "lastName",
    "email",
    "city",
    "amount",
    "registeredAt",
  ];
  const rows = [headers.join(",")];

  for (let index = 0; index < rowCount; index += 1) {
    const id = index + 1;
    const firstName = randomFrom(FIRST_NAMES);
    const lastName = randomFrom(LAST_NAMES);
    const city = randomFrom(CITIES);
    const email = `${firstName}.${lastName}${id}@example.com`
      .toLowerCase()
      .replace(" ", "");

    rows.push(
      [id, firstName, lastName, email, city, randomAmount(), randomDate()].join(
        ","
      )
    );
  }

  return rows.join("\n");
}
