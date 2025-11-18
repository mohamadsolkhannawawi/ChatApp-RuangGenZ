import * as Yup from 'yup';

/**
 * Validasi password:
 * - Minimal 8 karakter
 * - Minimal 1 huruf besar (uppercase)
 * - Minimal 1 huruf kecil (lowercase)
 * - Minimal 1 angka
 * - Minimal 1 karakter spesial
 */
export const passwordValidationSchema = Yup.string()
  .required('Password tidak boleh kosong')
  .min(8, 'Password minimal 8 karakter')
  .matches(/[A-Z]/, 'Password harus memiliki setidaknya 1 huruf besar')
  .matches(/[a-z]/, 'Password harus memiliki setidaknya 1 huruf kecil')
  .matches(/[0-9]/, 'Password harus memiliki setidaknya 1 angka')
  .matches(
    /[!@#$%^&*(),.?":{}|<>]/,
    'Password harus memiliki setidaknya 1 karakter spesial',
  );

/**
 * Skema validasi untuk form Registrasi.
 */
export const RegisterSchema = Yup.object().shape({
  fullName: Yup.string().required('Nama lengkap tidak boleh kosong'),

  username: Yup.string()
    .required('Username tidak boleh kosong')
    .min(3, 'Username minimal 3 karakter')
    .matches(
      /^[a-zA-Z0-9_]+$/, // Hanya alfanumerik dan underscore
      'Username hanya boleh berisi huruf, angka, dan underscore',
    ),

  email: Yup.string()
    .email('Email tidak valid')
    .required('Email tidak boleh kosong'),

  password: passwordValidationSchema, // Menggunakan skema password di atas

  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Password tidak cocok') // Harus sama dengan 'password'
    .required('Konfirmasi password tidak boleh kosong'),
});

/**
 * Skema validasi untuk form Login.
 */
export const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Email tidak valid')
    .required('Email tidak boleh kosong'),

  password: Yup.string().required('Password tidak boleh kosong'),
});
