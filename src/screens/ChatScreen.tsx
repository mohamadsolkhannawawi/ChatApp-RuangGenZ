// File: src/screens/ChatScreen.tsx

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
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { useAuth } from '@context/AuthContext';
// Impor 'ImageLibraryOptions' untuk kustomisasi
import {
  launchImageLibrary,
  ImageLibraryOptions,
} from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { isSameDay, formatDateSeparator } from '@utils/date';
import DateSeparator from '@components/DateSeparator';
import ChatMessage from '@components/ChatMessage';
import { MessageType, UserData, MessageStatus } from '@types/data';

const messagesCollection = firestore().collection('messages');

// Batas ukuran dokumen Firestore adalah 1MB (1,048,576 byte).
// Kita set batas aman 900KB (900,000 byte/karakter) untuk Base64
// agar ada ruang untuk field lain (user, createdAt, dll).
const MAX_BASE64_SIZE = 900000;

const ChatScreen: React.FC = () => {
  const { user } = useAuth();
  const [message, setMessage] = useState<string>('');
  const [messages, setMessages] = useState<MessageType[]>([]);
  // 'uploading' sekarang berarti 'memproses gambar'
  const [uploading, setUploading] = useState(false);

  const handleLogout = () => {
    auth().signOut();
  };

  useEffect(() => {
    const unsubscribe = messagesCollection
      .orderBy('createdAt', 'desc')
      .limit(50)
      .onSnapshot({ includeMetadataChanges: true }, querySnapshot => {
        const list: MessageType[] = [];

        // Loop melalui semua dokumen di snapshot
        querySnapshot.forEach(doc => {
          const data = doc.data();
          const isPending = doc.metadata.hasPendingWrites;

          list.push({
            id: doc.id,
            user: data.user,
            createdAt: data.createdAt?.toDate
              ? data.createdAt.toDate()
              : new Date(),
            text: data.text,
            imageBase64: data.imageBase64,
            status: isPending ? 'pending' : 'sent', // <-- Tetapkan status
          });
        });

        setMessages(list); // Set ulang semua messages
      });

    return () => unsubscribe();
  }, []);

  // --- FUNGSI MENGIRIM PESAN ---
  const sendMessage = useCallback(
    async (base64String: string | null = null) => {
      if (!message.trim() && !base64String) {
        return;
      }
      if (!user) return;

      setUploading(true); // Tampilkan loading saat mengirim
      try {
        const userDoc = await firestore()
          .collection('users')
          .doc(user.uid)
          .get();
        const userData = userDoc.data() as UserData;

        const clientTimestamp = new Date();

        const messageDoc: Omit<MessageType, 'id'> = {
          user: {
            uid: user.uid,
            displayName: userData.displayName || 'Anonim',
            email: userData.email,
          },
          // Gunakan timestamp klien untuk data 'pending'
          createdAt: clientTimestamp,
          // Set status 'pending' secara manual
          status: 'pending',
        };

        if (base64String) {
          messageDoc.imageBase64 = base64String; // Simpan Base64
          if (message.trim()) {
            messageDoc.text = message;
          }
        } else {
          messageDoc.text = message;
        }

        const finalDoc = {
          ...messageDoc,
          // Ganti 'createdAt' klien dengan timestamp server saat dikirim
          createdAt: firestore.FieldValue.serverTimestamp(),
        };

        await messagesCollection.add(finalDoc);
        setMessage('');
      } catch (error: any) {
        console.error('Gagal mengirim pesan:', error);
        // Tangkap error jika dokumen terlalu besar
        if (error.code === 'firestore/invalid-argument') {
          Alert.alert(
            'Gagal Mengirim',
            'Ukuran gambar terlalu besar (melebihi 1MB) setelah dikompresi.',
          );
        } else {
          Alert.alert('Gagal Mengirim', 'Terjadi kesalahan.');
        }
      } finally {
        setUploading(false); // Sembunyikan loading
      }
    },
    [message, user],
  );

  // --- FUNGSI MEMILIH GAMBAR ---
  const handlePickImage = async () => {
    if (uploading) return;

    // Opsi untuk kompresi gambar dan mengambil Base64
    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      includeBase64: true, // Ambil string Base64
      maxWidth: 500, // Kompresi gambar
      maxHeight: 500, // Kompresi gambar
      quality: 0.7, // (0.0 - 1.0) Kompresi kualitas
    };

    const result = await launchImageLibrary(options);
    if (result.didCancel || !result.assets || result.assets.length === 0) {
      return;
    }

    const base64 = result.assets[0].base64;
    if (!base64) {
      Alert.alert('Error', 'Gagal mendapatkan data gambar (Base64).');
      return;
    }

    // Pengecekan ukuran
    if (base64.length > MAX_BASE64_SIZE) {
      Alert.alert(
        'Gambar Terlalu Besar',
        `Ukuran gambar melebihi batas (maks 1MB). Coba pilih gambar lain.`,
      );
      return;
    }

    // Kirim pesan dengan data Base64
    await sendMessage(base64);
  };

  // --- RENDER ITEM ---
  const renderItem = useCallback(
    ({ item, index }: { item: MessageType }) => {
      let showDateSeparator = false;

      // Ambil pesan berikutnya (yang lebih tua, karena kita 'inverted')
      const nextMessage = messages[index + 1];

      if (!nextMessage) {
        // Ini adalah pesan paling awal (paling atas di chat)
        // Selalu tampilkan tanggal untuk pesan pertama
        showDateSeparator = true;
      } else {
        // Bandingkan tanggal item saat ini dengan item berikutnya
        const currentDate = item.createdAt;
        const nextDate = nextMessage.createdAt;
        if (!isSameDay(currentDate, nextDate)) {
          showDateSeparator = true;
        }
      }

      return (
        // Gunakan Fragment untuk mengelompokkan separator dan pesan
        <React.Fragment>
          {showDateSeparator && (
            <DateSeparator text={formatDateSeparator(item.createdAt)} />
          )}
          <ChatMessage item={item} currentUserId={user!.uid} />
        </React.Fragment>
      );
    },
    [user, messages], // <-- 'messages' harus ada di dependency array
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
          inverted
        />
        {uploading && (
          <View style={styles.uploadingIndicator}>
            <ActivityIndicator size="small" />
            <Text style={{ marginLeft: 8 }}>Memproses...</Text>
          </View>
        )}
        <View style={styles.inputRow}>
          <TouchableOpacity
            onPress={handlePickImage}
            style={styles.uploadButton}
            disabled={uploading}
          >
            <Icon name="attach-outline" size={24} color="#333" />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Ketik pesan..."
            value={message}
            onChangeText={setMessage}
          />
          <Button title="Kirim" onPress={() => sendMessage(null)} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  list: { padding: 10 },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#fff',
    minHeight: 40,
  },
  uploadButton: {
    padding: 8,
    marginRight: 8,
  },
  uploadingIndicator: {
    flexDirection: 'row',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
});

export default ChatScreen;
