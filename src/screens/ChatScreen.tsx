import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  View,
  ActivityIndicator,
  Text,
  Alert,
  Image,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '@context/AuthContext';
import {
  launchImageLibrary,
  ImageLibraryOptions,
} from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';

import ChatInputBar from '@components/ChatInputBar';
import ChatMessage from '@components/ChatMessage';
import DateSeparator from '@components/DateSeparator';
import ImageViewer from '@components/ImageViewer';

import { ClientMessageType, UserData, FirestoreMessageType } from '@types/data';
import { isSameDay, formatDateSeparator } from '@utils/date';

const messagesCollection = firestore().collection('messages');
const MAX_BASE64_SIZE = 900000;

const ChatScreen: React.FC = () => {
  const { user } = useAuth();
  const [message, setMessage] = useState<string>('');
  const [messages, setMessages] = useState<ClientMessageType[]>([]);
  const [uploading, setUploading] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [imageToView, setImageToView] = useState<string | null>(null);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
      },
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      },
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const markMessagesAsRead = useCallback(
    async (idsToMark: string[], currentUid: string) => {
      if (idsToMark.length === 0) return;
      try {
        const FieldValueRuntime = (firestore as any).FieldValue;
        if (
          FieldValueRuntime &&
          typeof FieldValueRuntime.arrayUnion === 'function'
        ) {
          const batch = firestore().batch();
          idsToMark.forEach(id => {
            const docRef = messagesCollection.doc(id);
            batch.update(docRef, {
              readBy: FieldValueRuntime.arrayUnion(currentUid),
            });
          });
          await batch.commit();
        } else {
          await Promise.all(
            idsToMark.map(async id => {
              try {
                const docRef = messagesCollection.doc(id);
                const snap = await docRef.get();
                const existing = (snap.data() as any)?.readBy || [];
                if (!existing.includes(currentUid)) {
                  const merged = Array.from(new Set([...existing, currentUid]));
                  await docRef.update({ readBy: merged });
                }
              } catch (e) {
                console.warn(
                  '[ReadReceipt] Fallback update gagal untuk',
                  id,
                  e,
                );
              }
            }),
          );
        }
      } catch (error) {
        console.error('[ReadReceipt] Gagal update status dibaca:', error);
      }
    },
    [],
  );

  useEffect(() => {
    if (!user) return () => {};

    const currentUid = (user as any).uid || (user as any)._user?.uid;

    const unsubscribe = messagesCollection
      .orderBy('createdAt', 'desc')
      .limit(50)
      .onSnapshot({ includeMetadataChanges: true }, querySnapshot => {
        const list: ClientMessageType[] = [];
        const idsToMarkAsRead: string[] = [];
        querySnapshot.forEach(doc => {
          const data = doc.data() as Omit<FirestoreMessageType, 'id'>;
          const isPending = doc.metadata.hasPendingWrites;
          const isMyMessage = data.user.uid === currentUid;
          let status: ClientMessageType['status'] = 'sent';
          if (isPending) {
            status = 'pending';
          } else if (isMyMessage && data.readBy && data.readBy.length > 1) {
            status = 'read';
          }
          if (!isMyMessage && !data.readBy?.includes(currentUid)) {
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
            readBy: data.readBy || [],
            status: status,
          });
        });
        setMessages(list);
        markMessagesAsRead(idsToMarkAsRead, currentUid);
      });
    return () => unsubscribe();
  }, [user, markMessagesAsRead]);

  const handleSend = useCallback(async () => {
    const textToSend = message.trim();
    const imageToSend = pendingImage;
    if (!textToSend && !imageToSend) return;
    if (!user) return;

    setUploading(true);
    try {
      const userUid = (user as any).uid;
      const userDocRef = firestore().collection('users').doc(userUid);
      const userDoc = await userDocRef.get();
      let userData = userDoc.data() as UserData | undefined;

      if (!userDoc.exists || !userData) {
        const fallbackDisplayName = (user as any).displayName || 'Anonim';
        const fallbackUsername =
          ((user as any).email?.split('@')[0] as string) ?? 'no_username';

        userData = {
          uid: userUid,
          email: (user as any).email ?? '',
          displayName: fallbackDisplayName,
          username: fallbackUsername,
          fullName: fallbackDisplayName,
          createdAt: new Date(),
        } as UserData;
        try {
          await userDocRef.set(userData, { merge: true });
          console.log(
            '[Chat] Dokumen pengguna tidak ditemukan, dibuat otomatis di Firestore.',
          );
        } catch (setErr) {
          console.warn(
            '[Chat] Gagal membuat dokumen pengguna otomatis:',
            setErr,
          );
        }
      }
      const FieldValueRuntime = (firestore as any).FieldValue;
      const createdAtValue =
        FieldValueRuntime &&
        typeof FieldValueRuntime.serverTimestamp === 'function'
          ? FieldValueRuntime.serverTimestamp()
          : new Date();

      const finalDoc: Omit<FirestoreMessageType, 'id'> = {
        user: {
          uid: userUid,
          displayName: userData?.displayName ?? 'Anonim',
          email: userData?.email ?? '',
          username: userData?.username ?? 'no_username',
          photoBase64: (userData as any)?.photoBase64 || null,
        },
        createdAt: createdAtValue as any,
        readBy: [userUid],
      };
      if (imageToSend) finalDoc.imageBase64 = imageToSend;
      if (textToSend) finalDoc.text = textToSend;
      await messagesCollection.add(finalDoc);
      setMessage('');
      setPendingImage(null);
    } catch (error: any) {
      console.error('Gagal mengirim pesan:', error);
      Alert.alert('Gagal Mengirim', 'Pesan gagal terkirim.');
    } finally {
      setUploading(false);
    }
  }, [message, user, pendingImage]);

  const handlePickImage = async () => {
    if (uploading) return;
    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      includeBase64: true,
      maxWidth: 500,
      maxHeight: 500,
      quality: 0.7,
    };
    setUploading(true);
    const result = await launchImageLibrary(options);
    if (result.didCancel || !result.assets || result.assets.length === 0) {
      setUploading(false);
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
    setPendingImage(base64);
    setUploading(false);
  };

  const renderItem = useCallback(
    ({ item, index }: { item: ClientMessageType; index: number }) => {
      let showDateSeparator = false;
      const nextMessage = messages[index + 1];
      // For inverted FlatList, show separator only when crossing a day boundary.
      // This ensures separator appears once per day between messages of different days.
      if (nextMessage && !isSameDay(item.createdAt, nextMessage.createdAt)) {
        showDateSeparator = true;
      }
      return (
        <React.Fragment>
          {showDateSeparator && (
            <DateSeparator text={formatDateSeparator(item.createdAt)} />
          )}
          <ChatMessage
            item={item}
            currentUserId={(user as any).uid}
            onPressImage={(base64: string) => {
              setImageToView(base64);
              setImageViewerVisible(true);
            }}
          />
        </React.Fragment>
      );
    },
    [user, messages],
  );

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <FlatList
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          style={{ flex: 1 }}
          inverted
        />

        {uploading && (
          <View style={styles.uploadingIndicator}>
            <ActivityIndicator size="small" />
            <Text style={{ marginLeft: 8 }}>Memproses...</Text>
          </View>
        )}

        {pendingImage && (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: `data:image/jpeg;base64,${pendingImage}` }}
              style={styles.previewImage}
            />
            <TouchableOpacity
              onPress={() => setPendingImage(null)}
              style={styles.previewCancel}
            >
              <Icon name="close-circle" size={24} color="#666" />
            </TouchableOpacity>
          </View>
        )}

        <ImageViewer
          visible={imageViewerVisible}
          base64={imageToView}
          onClose={() => {
            setImageViewerVisible(false);
            setImageToView(null);
          }}
        />

        <ChatInputBar
          message={message}
          setMessage={setMessage}
          onSend={handleSend}
          onPickImage={handlePickImage}
          isSending={uploading}
          isKeyboardVisible={isKeyboardVisible}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  keyboardAvoidingContainer: {
    flex: 1,
  },
  list: { padding: 10 },
  uploadingIndicator: {
    flexDirection: 'row',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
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
    left: 55,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
});

export default ChatScreen;
