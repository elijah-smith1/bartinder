import type { ID } from './common';

export interface CartItem {
  menuItemId: ID;
  qty: number;
  notes?: string;
}

export type OrderStatus =
  | 'draft'
  | 'submitted'
  | 'in_progress'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type PaymentFlow = 'tab' | 'pay_now';

export interface CustomerLabel {
  name?: string;
  table?: string;
}

export interface Order {
  id: ID;
  barId: ID;
  sessionId: ID;
  items: CartItem[];
  status: OrderStatus;
  createdAt: number;
  paymentFlow: PaymentFlow;
  customerLabel?: CustomerLabel;
  square?: {
    orderId?: string;
    paymentId?: string;
  };
}

// Status progression for display
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  draft: 'Draft',
  submitted: 'Order Received',
  in_progress: 'Being Prepared',
  ready: 'Ready for Pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'submitted',
  'in_progress',
  'ready',
  'completed',
];


