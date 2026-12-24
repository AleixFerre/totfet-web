export interface Item {
  id: number;
  name: string;
  amount: number;
  closed: boolean;
  list_id: number;
  categoryId: number | null;
}
