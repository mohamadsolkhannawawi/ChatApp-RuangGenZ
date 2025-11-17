// File: src/screens/ChatScreen.tsx

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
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
import {
  ClientMessageType,
  FirestoreMessageType,
  UserData,
  MessageStatus,
} from '@types/data';
import DateSeparator from '@components/DateSeparator';
import ChatMessage from '@components/ChatMessage';
import { SafeAreaView } from 'react-native-safe-area-context';

const messagesCollection = firestore().collection('messages');

// Batas ukuran dokumen Firestore adalah 1MB (1,048,576 byte).
// Kita set batas aman 900KB (900,000 byte/karakter) untuk Base64
// agar ada ruang untuk field lain (user, createdAt, dll).
const MAX_BASE64_SIZE = 900000;

const ChatScreen: React.FC = () => {
  const { user } = useAuth();
  const [message, setMessage] = useState<string>('');
  const [messages, setMessages] = useState<ClientMessageType[]>([]);
  // 'uploading' sekarang berarti 'memproses gambar'
  const [uploading, setUploading] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);

  const handleLogout = () => {
    auth().signOut();
  };

  // --- FUNGSI: Mark as Read ---
  const markMessagesAsRead = useCallback(
    async (idsToMark: string[], currentUid: string) => {
      // Hanya jalankan jika ada yang perlu di-update
      if (idsToMark.length === 0) return;

      // Jalankan ini di latar belakang (fire-and-forget)
      try {
        const batch = firestore().batch();
        idsToMark.forEach(id => {
          const docRef = messagesCollection.doc(id);
          batch.update(docRef, {
            // Tambahkan UID kita ke array 'readBy'
            readBy: firestore.FieldValue.arrayUnion(currentUid),
          });
        });
        await batch.commit();
      } catch (error) {
        console.error('[ReadReceipt] Gagal update status dibaca:', error);
      }
    },
    [],
  ); // useCallback kosong, hanya dibuat sekali

  useEffect(() => {
    if (!user) return () => {};
    const currentUid = user.uid;

    const unsubscribe = messagesCollection
      .orderBy('createdAt', 'desc')
      .limit(50)
      .onSnapshot({ includeMetadataChanges: true }, querySnapshot => {
        const list: ClientMessageType[] = [];
        const idsToMarkAsRead: string[] = []; // Kumpulkan pesan untuk di-update

        querySnapshot.forEach(doc => {
          // Ambil data dan pastikan tipenya
          const data = doc.data() as Omit<FirestoreMessageType, 'id'>;
          const isPending = doc.metadata.hasPendingWrites;
          const isMyMessage = data.user.uid === currentUid;

          // Hitung status client-side
          let status: MessageStatus = 'sent'; // Default
          if (isPending) {
            status = 'pending';
          } else if (isMyMessage && data.readBy && data.readBy.length > 1) {
            // Jika ini pesan saya, dan 'readBy' punya > 1 UID
            // (karena UID kita sendiri sudah ada di sana)
            status = 'read';
          }

          // Logika untuk menandai "dibaca"
          if (
            !isMyMessage && // Ini bukan pesan saya
            !data.readBy?.includes(currentUid) // Saya belum membacanya
          ) {
            idsToMarkAsRead.push(doc.id);
          }

          list.push({
            id: doc.id,
            user: data.user,
            createdAt: data.createdAt?.toDate
              ? data.createdAt.toDate()
              : new Date(),
            text: data.text,
            imageBase64: data.imageBase64,
            readBy: data.readBy || [], // Ambil array readBy
            status: status, // Status yang sudah dihitung
          });
        });

        setMessages(list);

        // Jalankan update "dibaca" di latar belakang
        markMessagesAsRead(idsToMarkAsRead, currentUid);
      });

    return () => unsubscribe();
  }, [user, markMessagesAsRead]); // Tambahkan dependensi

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
          username: userData.username || 'no_username',
        },
        createdAt: clientTimestamp, // Gunakan timestamp klien untuk 'pending'
        status: 'pending',
        readBy: [user.uid],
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
    setPendingImage(base64);
    setUploading(false); // Selesai processing
  };

  const renderItem = useCallback(
    ({ item, index }: { item: ClientMessageType }) => {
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
