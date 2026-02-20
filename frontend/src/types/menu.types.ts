export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  dietary_tags: string;
  available: number;
  created_at: string;
}

export interface MenuResponse {
  items: MenuItem[];
  categories?: string[];
  category?: string;
}
