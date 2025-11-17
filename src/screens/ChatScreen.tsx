import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { useAuth } from '@context/AuthContext';

// Definisikan tipe data Firestore untuk user
type UserData = {
  uid: string;
  email: string;
  displayName: string;
};

// Tipe untuk data pesan
type MessageType = {
  id: string;
  text: string;
  user: UserData; // Simpan objek user, bukan string nama
  createdAt: Date;
};

const messagesCollection = firestore().collection('messages');

const ChatScreen: React.FC = () => {
  // Ambil user dari context, BUKAN dari route.params
  const { user } = useAuth();

  const [message, setMessage] = useState<string>('');
  const [messages, setMessages] = useState<MessageType[]>([]);

  // Tambahkan Tombol Logout
  React.useLayoutEffect(() => {
    console.log('ChatScreen perlu akses ke navigation untuk header');
  }, []);

  const handleLogout = () => {
    auth().signOut();
  };

  useEffect(() => {
    const unsubscribe = messagesCollection
      .orderBy('createdAt', 'desc') // Kita urutkan 'desc' untuk data terbaru di atas
      .limit(50) // Batasi 50 pesan terakhir
      .onSnapshot(querySnapshot => {
        const list: MessageType[] = [];
        querySnapshot.forEach(doc => {
          const data = doc.data();
          list.push({
            id: doc.id,
            text: data.text,
            user: data.user, // Asumsikan kita simpan objek user
            createdAt: data.createdAt?.toDate(),
          });
        });
        setMessages(list);
      });

    return () => unsubscribe();
  }, []);

  const sendMessage = useCallback(async () => {
    if (!message.trim() || !user) return; // Pastikan user ada

    try {
      const userDoc = await firestore().collection('users').doc(user.uid).get();
      const userData = userDoc.data() as UserData;

      if (!userData) {
        Alert.alert('Error', 'Data pengguna tidak ditemukan.');
        return;
      }

      await messagesCollection.add({
        text: message,
        user: {
          // Simpan data user yang relevan
          uid: user.uid,
          displayName: userData.displayName || 'Anonim',
          email: userData.email,
        },
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
      setMessage('');
    } catch (error) {
      console.error('Gagal mengirim pesan:', error);
    }
  }, [message, user]);

  const renderItem = ({ item }: { item: MessageType }) => (
    <View
      style={[
        styles.msgBox,
        // Cek berdasarkan UID
        item.user.uid === user?.uid ? styles.myMsg : styles.otherMsg,
      ]}
    >
      <Text style={styles.sender}>{item.user.displayName}</Text>
      <Text style={styles.text}>{item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Button title="Logout" onPress={handleLogout} color="red" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <FlatList
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          inverted // Balik FlatList, chat terbaru di bawah
        />
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Ketik pesan..."
            value={message}
            onChangeText={setMessage}
          />
          <Button title="Kirim" onPress={sendMessage} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  list: { padding: 10 },
  msgBox: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 8,
    maxWidth: '80%',
  },
  myMsg: {
    backgroundColor: '#d1f0ff',
    alignSelf: 'flex-end',
  },
  otherMsg: {
    backgroundColor: '#eee',
    alignSelf: 'flex-start',
  },
  sender: {
    fontWeight: 'bold',
    marginBottom: 2,
    fontSize: 12,
  },
  text: {
    fontSize: 16,
  },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
});
export default ChatScreen;
