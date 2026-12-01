/** Response shapes shared by every endpoint. See docs/api-contract.md. */
export type ApiResponse<T> = {
  data: T;
};

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  data: T[];
  meta: PageMeta;
};

export type ApiFieldError = {
  field: string;
  message: string;
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: ApiFieldError[];
  };
};
