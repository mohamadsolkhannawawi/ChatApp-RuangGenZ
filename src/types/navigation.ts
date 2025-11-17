// Tipe untuk screens sebelum login
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// Tipe untuk screens setelah login
export type MainStackParamList = {
  Chat: undefined; // Chat tidak lagi perlu parameter 'name'
};