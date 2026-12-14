"use client";

export function DeleteButton({ action, id, what }: { action: (fd: FormData) => Promise<void>; id: number; what: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Xóa ${what}? Thao tác này không hoàn tác được.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn btn-sm border-[1.5px] border-danger/40 text-danger hover:bg-danger hover:text-white">
        Xóa {what}
      </button>
    </form>
  );
}
