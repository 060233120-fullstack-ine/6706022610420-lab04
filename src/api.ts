import type { Equipment } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEquipment(value: unknown): value is Equipment {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    (value.status === "available" || value.status === "borrowed")
  );
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data: unknown = await res.json();
    if (isRecord(data) && typeof data.message === "string") {
      return data.message;
    }
  } catch {
    // ไม่มี JSON body
  }
  return `${fallback} (${res.status})`;
}

async function requestJson(
  input: string,
  init: RequestInit | undefined,
  fallbackError: string,
): Promise<unknown> {
  const res = await fetch(input, init);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, fallbackError));
  }
  if (res.status === 204) {
    return undefined;
  }
  return res.json();
}

export async function getItems(): Promise<Equipment[]> {
  const data = await requestJson("/api/items", undefined, "โหลดไม่สำเร็จ");
  if (!Array.isArray(data) || !data.every(isEquipment)) {
    throw new Error("รูปแบบข้อมูลจาก API ไม่ถูกต้อง");
  }
  return data;
}

export async function addRequest(name: string): Promise<Equipment> {
  const data = await requestJson(
    "/api/items",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    },
    "เพิ่มไม่สำเร็จ",
  );
  if (!isEquipment(data)) {
    throw new Error("รูปแบบข้อมูลอุปกรณ์ไม่ถูกต้อง");
  }
  return data;
}

export async function borrowRequest(id: number, userId: string): Promise<void> {
  await requestJson(
    `/api/items/${id}/borrow`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    },
    "ยืมไม่สำเร็จ",
  );
}

export async function returnRequest(id: number): Promise<void> {
  await requestJson(`/api/items/${id}/return`, { method: "POST" }, "คืนไม่สำเร็จ");
}

export async function removeRequest(id: number): Promise<void> {
  await requestJson(`/api/items/${id}`, { method: "DELETE" }, "ลบไม่สำเร็จ");
}