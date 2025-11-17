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
  Image,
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
  const [pendingImage, setPendingImage] = useState<string | null>(null);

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

  // --- MODIFIKASI FUNGSI MENGIRIM PESAN ---
  // Sekarang hanya ada 1 fungsi kirim, yang dipanggil oleh tombol "Kirim"
  const sendMessage = useCallback(async () => {
    // Ambil teks dan gambar dari state
    const textToSend = message.trim();
    const imageToSend = pendingImage;

    // Validasi: Jangan kirim jika tidak ada apa-apa
    if (!textToSend && !imageToSend) {
      return;
    }
    if (!user) return;

    setUploading(true); // Tampilkan loading saat mengirim
    try {
      const userDoc = await firestore().collection('users').doc(user.uid).get();
      const userData = userDoc.data() as UserData;

      const clientTimestamp = new Date();

      // Buat dokumen pesan dasar
      const messageDoc: Omit<MessageType, 'id' | 'createdAt'> = {
        user: {
          uid: user.uid,
          displayName: userData.displayName || 'Anonim',
          email: userData.email,
        },
        createdAt: clientTimestamp, // Gunakan timestamp klien untuk 'pending'
        status: 'pending',
      };

      // Tambahkan teks dan/atau gambar jika ada
      if (imageToSend) {
        messageDoc.imageBase64 = imageToSend;
      }
      if (textToSend) {
        messageDoc.text = textToSend;
      }

      // Ganti createdAt klien dengan timestamp server saat dikirim
      const finalDoc = {
        ...messageDoc,
        createdAt: firestore.FieldValue.serverTimestamp(),
      };

      await messagesCollection.add(finalDoc);

      // --- BERSIHKAN STATE SETELAH TERKIRIM ---
      setMessage('');
      setPendingImage(null); // <-- Hapus gambar dari pratinjau
    } catch (error: any) {
      console.error('Gagal mengirim pesan:', error);
      // ... (penanganan error 1MB)
    } finally {
      setUploading(false); // Sembunyikan loading
    }
  }, [message, user, pendingImage]); // <-- Tambahkan pendingImage ke dependensi

  // --- MODIFIKASI FUNGSI MEMILIH GAMBAR ---
  const handlePickImage = async () => {
    if (uploading) return;

    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      includeBase64: true,
      maxWidth: 500,
      maxHeight: 500,
      quality: 0.7,
    };

    setUploading(true); // Tampilkan 'processing'
    const result = await launchImageLibrary(options);

    if (result.didCancel || !result.assets || result.assets.length === 0) {
      setUploading(false); // Batal
      return;
    }

    const base64 = result.assets[0].base64;
    if (!base64) {
      Alert.alert('Error', 'Gagal mendapatkan data gambar (Base64).');
      setUploading(false);
      return;
    }

    if (base64.length > MAX_BASE64_SIZE) {
      Alert.alert(
        'Gambar Terlalu Besar',
        `Ukuran gambar melebihi batas (maks 1MB).`,
      );
      setUploading(false);
      return;
    }

    // --- JANGAN KIRIM! TAPI SET KE STATE PRATINJAU ---
    // await sendMessage(base64); // <-- HAPUS INI
    setPendingImage(base64); // <-- GANTI DENGAN INI
    setUploading(false); // Selesai processing
  };

  // ... (renderItem sama seperti Task 7.4)
  const renderItem = useCallback(
    ({ item, index }: { item: MessageType }) => {
      let showDateSeparator = false;
      const nextMessage = messages[index + 1];

      if (!nextMessage) {
        showDateSeparator = true;
      } else {
        const currentDate = item.createdAt;
        const nextDate = nextMessage.createdAt;
        if (!isSameDay(currentDate, nextDate)) {
          showDateSeparator = true;
        }
      }

      return (
        <React.Fragment>
          {showDateSeparator && (
            <DateSeparator text={formatDateSeparator(item.createdAt)} />
          )}
          <ChatMessage item={item} currentUserId={user!.uid} />
        </React.Fragment>
      );
    },
    [user, messages],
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

        {/* Tampilkan loading (bisa untuk processing atau sending) */}
        {uploading && (
          <View style={styles.uploadingIndicator}>
            <ActivityIndicator size="small" />
            <Text style={{ marginLeft: 8 }}>Memproses...</Text>
          </View>
        )}

        {/* --- TAMPILKAN PRATINJAU GAMBAR --- */}
        {pendingImage && (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: `data:image/jpeg;base64,${pendingImage}` }}
              style={styles.previewImage}
            />
            {/* Tombol Batal Pratinjau */}
            <TouchableOpacity
              onPress={() => setPendingImage(null)}
              style={styles.previewCancel}
            >
              <Icon name="close-circle" size={24} color="#666" />
            </TouchableOpacity>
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
            multiline // <-- Aktifkan multiline untuk caption panjang
          />
          {/* Tombol Kirim sekarang memanggil sendMessage tanpa parameter */}
          <Button title="Kirim" onPress={sendMessage} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// --- TAMBAHKAN STYLE BARU UNTUK PRATINJAU ---
const styles = StyleSheet.create({
  // ... (styles lama tetap ada)
  previewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#f9f9f9',
  },
  previewImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
  },
  previewCancel: {
    position: 'absolute',
    top: 0,
    left: 55, // Sesuaikan posisi X
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  // Pastikan style lama masih ada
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
    // Sesuaikan untuk multiline
    maxHeight: 120, // Batasi tinggi
    paddingTop: 10,
    paddingBottom: 10,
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
