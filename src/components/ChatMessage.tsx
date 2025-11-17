import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { MessageType } from '@types/data';
type Props = {
  item: MessageType;
  currentUserId: string;
};

// memo() adalah optimasi React untuk mencegah render ulang yang tidak perlu
const ChatMessage: React.FC<Props> = React.memo(({ item, currentUserId }) => {
  // Tentukan apakah ini pesan kita atau bukan
  const isMyMessage = item.user.uid === currentUserId;

  return (
    <View
      style={[
        styles.msgBox,
        isMyMessage ? styles.myMsg : styles.otherMsg, // Terapkan style
      ]}
    >
      {/* Tampilkan nama pengirim jika itu BUKAN pesan kita */}
      {!isMyMessage && (
        <Text style={styles.sender}>{item.user.displayName}</Text>
      )}

      {/* Tampilkan gambar dari Base64 jika ada */}
      {item.imageBase64 && (
        <Image
          source={{
            uri: `data:image/jpeg;base64,${item.imageBase64}`,
          }}
          style={styles.image}
        />
      )}

      {/* Tampilkan teks jika ada */}
      {item.text && <Text style={styles.text}>{item.text}</Text>}

      {/* TODO (TASK BERIKUTNYA): 
        Kita akan menambahkan ikon status (pending/sent) di sini
      */}
    </View>
  );
});

const styles = StyleSheet.create({
  msgBox: {
    padding: 10,
    marginVertical: 6,
    borderRadius: 8,
    maxWidth: '80%',
    minWidth: '20%',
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
    marginBottom: 4,
    fontSize: 12,
    color: '#333', // Warna bisa disesuaikan
  },
  text: {
    fontSize: 16,
    color: '#000', // Warna bisa disesuaikan
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginTop: 4,
    marginBottom: 4,
  },
});

export default ChatMessage;
