// Tipe untuk data Firestore user
export type UserData = {
  uid: string;
  email: string;
  displayName: string;
  username: string;
};

// Tipe data seperti yang disimpan di Firestore
export type FirestoreMessageType = {
  id: string;
  user: UserData;
  createdAt: Date; // Kita akan asumsikan ini dikonversi di klien
  text?: string;
  imageBase64?: string;
  readBy: string[]; //(Array of UIDs)
};

// Tipe untuk status pesan
export type MessageStatus = 'pending' | 'sent' | 'read';

// Tipe ini menggabungkan data Firestore + status client-side
export type ClientMessageType = FirestoreMessageType & {
  status: MessageStatus;
};
