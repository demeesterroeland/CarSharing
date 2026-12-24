"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function useEditModal() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const actionParam = searchParams.get("action");
  const editIdParam = searchParams.get("edit");

  const adding = actionParam === "add";
  const editingId = editIdParam ? Number(editIdParam) : null;

  const [modalClosed, setModalClosed] = useState(false);
  useEffect(() => {
    setModalClosed(false);
  }, [editingId]);

  // Without the router: it asks the server for the page, which fails without a connection.
  const open = (params: URLSearchParams) =>
    window.history.pushState(null, "", `${pathname}?${params.toString()}`);

  const openAdd = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("action", "add");
    open(params);
  };

  const openEdit = (id: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("edit", String(id));
    open(params);
  };

  const closeModal = () => {
    setModalClosed(true);
    window.history.replaceState(null, "", pathname);
  };

  return { adding, editingId, modalClosed, openAdd, openEdit, closeModal };
}
