export type User = {
  id: number;
  name: string;
  email: string;
};

export type ServerPage<T> = {
  data: T[];
  total: number;
};
