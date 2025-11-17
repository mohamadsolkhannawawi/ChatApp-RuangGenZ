// File: src/types/navigation.ts

export type RootStackParamList = {
  Login: undefined; // Layar Login tidak menerima parameter
  Chat: { name: string }; // Layar Chat menerima 'name' sebagai string
};
