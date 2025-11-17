// File: src/components/DateSeparator.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  text: string;
};

const DateSeparator: React.FC<Props> = ({ text }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center', // Posisikan di tengah
    backgroundColor: '#e0e0e0', // Warna abu-abu
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginVertical: 12, // Beri jarak atas-bawah
  },
  text: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#555',
  },
});

export default DateSeparator;
