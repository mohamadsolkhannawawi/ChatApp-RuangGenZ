import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { COLORS } from '@constants/colors';
import Icon from 'react-native-vector-icons/Ionicons';

type Props = {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur: (e: any) => void;
  iconName: string;
  secureTextEntry?: boolean;

  error?: string;
  touched?: boolean;

  [key: string]: any;
};

const CustomInput: React.FC<Props> = ({
  placeholder,
  value,
  onChangeText,
  onBlur,
  iconName,
  secureTextEntry,
  error,
  touched,
  ...props
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const hasError = touched && error;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inputContainer,
          hasError ? styles.inputError : styles.inputDefault,
        ]}
      >
        <Icon
          name={iconName}
          size={22}
          color={hasError ? COLORS.danger : COLORS.textSecondary}
          style={styles.icon}
        />

        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          {...props}
        />

        {secureTextEntry && (
          <TouchableOpacity onPress={() => setIsPasswordVisible(prev => !prev)}>
            <Icon
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={COLORS.textSecondary}
              style={styles.iconRight}
            />
          </TouchableOpacity>
        )}
      </View>

      {hasError && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundPrimary,
    borderRadius: 12,
    borderWidth: 1,
  },
  inputDefault: {
    borderColor: COLORS.backgroundPrimary,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  icon: {
    paddingLeft: 16,
  },
  iconRight: {
    paddingRight: 16,
  },
  input: {
    flex: 1,
    padding: 16,
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
  },
});

export default CustomInput;
