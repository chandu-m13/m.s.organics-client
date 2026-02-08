export interface Order {
  id: number;
  order_unique_id: string;
  is_active: boolean;
  max_date_requsted_by_customer: string;
  delivery_date: string | null;
  createdAt: string;
  customer: {
    id: number;
    name: string;
    email: string | null;
    mobile_number: string;
    address: {
      id: number;
      address_line: string;
      city: string;
      district: string;
      pin_code: string | null;
    };
  };
  orderDateConfirmation: {
    id: number;
    label: string;
  };
  batchAllocations: {
    id: number;
    quantity_allocated: number;
    product: {
      id: number;
      name: string;
      description: string;
      price_per_kg: number;
      image: {
        id: number;
        name: string;
        source_url: string;
      };
    };
    batch: {
      id: number;
      batch_code: string;
      price_per_kg: number;
      start_date: string;
      end_date: string;
    };
  }[];
}

export interface OrderSearchFilter {
  orderUniqueId?: string;
  customerName?: string;
  customerEmail?: string;
  customerMobile?: string;
  deliveryDateFrom?: string;
  deliveryDateTo?: string;
}

export interface OrderPagination {
  totalCount: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  offset: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface OrderResponse {
  success: boolean;
  message: string;
  data: {
    orders: Order[];
    pagination: OrderPagination;
  };
}
