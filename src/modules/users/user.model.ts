export type User = {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  refresh_token?: string; // Google refresh token
};
