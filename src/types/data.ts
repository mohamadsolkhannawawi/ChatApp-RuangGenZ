// Tipe untuk data Firestore user
export type UserData = {
  uid: string;
  email: string;
  displayName: string;
};

// Tipe untuk status pesan
export type MessageStatus = 'pending' | 'sent' | 'read';

// Tipe untuk pesan
export type MessageType = {
  id: string;
  user: UserData;
  createdAt: Date;
  text?: string;
  imageBase64?: string;
  status: MessageStatus;
};
