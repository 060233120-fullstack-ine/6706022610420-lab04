// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowRequest, removeRequest, returnRequest } from "../api";
import { USER_ID } from "../user";
import type { Equipment } from "../types";

interface Props {
  item: Equipment;
}

const USER_LABELS: Record<string, string> = {
  kong: "ก้อง",
  friend: "เพื่อน",
  teacher: "อาจารย์",
};

function formatBorrower(item: Equipment): string {
  if (item.status === "available") return "ว่าง";
  const raw = item.borrowedBy ?? item.borrowedBy ?? "";
  const label = USER_LABELS[raw] ?? raw;
  return label ? `ถูกยืม · ${label}` : "ถูกยืม";
}

export function EquipmentRow({ item }: Props) {
  const queryClient = useQueryClient();

  const borrow = useMutation({
    mutationFn: (id: number) => borrowRequest(id, USER_ID),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["items"] }),
  });

  const giveBack = useMutation({
    mutationFn: (id: number) => returnRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["items"] }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => removeRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["items"] }),
  });

  const isBusy = borrow.isPending || giveBack.isPending || remove.isPending;
  const activeError = borrow.error ?? giveBack.error ?? remove.error;
  const isAvailable = item.status === "available";

  return (
    <li>
      <span>{item.name}</span>
      <span>{formatBorrower(item)}</span>
      {isAvailable ? (
        <button
          type="button"
          onClick={() => {
            giveBack.reset();
            remove.reset();
            borrow.mutate(item.id);
          }}
          disabled={isBusy}
        >
          ยืม
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            borrow.reset();
            remove.reset();
            giveBack.mutate(item.id);
          }}
          disabled={isBusy}
        >
          คืน
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          borrow.reset();
          giveBack.reset();
          remove.mutate(item.id);
        }}
        disabled={isBusy}
      >
        ลบ
      </button>
      {activeError instanceof Error && (
        <span role="alert">{activeError.message}</span>
      )}
    </li>
  );
}