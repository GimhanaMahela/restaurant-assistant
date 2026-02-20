import type { MenuResponse } from "../types/menu.types";
import { apiGet, apiPostFormData } from "./client";

export function getMenuItems(category?: string): Promise<MenuResponse> {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return apiGet<MenuResponse>(`/menu${query}`);
}

export function uploadMenuPDF(file: File): Promise<{ message: string; chunks: number; filename: string }> {
  const formData = new FormData();
  formData.append("file", file);
  return apiPostFormData("/menu/upload", formData);
}
