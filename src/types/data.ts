export type UserData = {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  photoBase64?: string | null;
};

export type FirestoreMessageType = {
  id: string;
  user: UserData;
  createdAt: Date;
  text?: string;
  imageBase64?: string;
  readBy: string[];
};

export type MessageStatus = 'pending' | 'sent' | 'read';

export type ClientMessageType = FirestoreMessageType & {
  status: MessageStatus;
};
