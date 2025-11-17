import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { ClientMessageType } from '@types/data';
import Icon from 'react-native-vector-icons/Ionicons';
type Props = {
  item: ClientMessageType;
  currentUserId: string;
};

// --- BUAT FUNGSI HELPER UNTUK FORMAT WAKTU ---
const formatTime = (date: Date): string => {
  if (!date) return ''; // Pengaman jika tanggal tidak valid

  // Format ke "13:07" (format 24 jam)
  // 'id-ID' digunakan untuk memastikan format lokal
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false, // Gunakan format 24 jam
  });
};

// memo() adalah optimasi React untuk mencegah render ulang yang tidak perlu
const ChatMessage: React.FC<Props> = React.memo(({ item, currentUserId }) => {
  // Tentukan apakah ini pesan kita atau bukan
  const isMyMessage = item.user.uid === currentUserId;
  const timeString = formatTime(item.createdAt);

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

      {/* Tampilkan status hanya untuk pesan kita sendiri */}
      <View style={styles.statusContainer}>
        <Text style={styles.timeText}>{timeString}</Text>

        {isMyMessage && (
          <View style={styles.statusIcons}>
            {/* --- LOGIKA STATUS BARU --- */}
            {item.status === 'pending' && (
              <Icon name="time-outline" size={14} color="#999" />
            )}
            {item.status === 'sent' && (
              <Icon name="checkmark-outline" size={16} color="#34B7F1" />
            )}
            {item.status === 'read' && (
              // Tampilkan centang dua (biru)
              <Icon name="checkmark-done-outline" size={16} color="#34B7F1" />
            )}
          </View>
        )}
      </View>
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
  statusContainer: {
    flexDirection: 'row', // Buat waktu dan ikon berdampingan
    alignItems: 'flex-end', // Ratakan ke bawah
    justifyContent: 'flex-end', // Dorong ke kanan
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#999',
    marginRight: 4, // Beri jarak antara waktu dan ikon status
  },
  statusIcons: {
    // Wrapper ini memastikan ikon tetap di sebelah kanan waktu
  },
});

export default ChatMessage;
