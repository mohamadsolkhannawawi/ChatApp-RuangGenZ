import * as Yup from 'yup';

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

export const RegisterSchema = Yup.object().shape({
  fullName: Yup.string().required('Nama lengkap tidak boleh kosong'),

  username: Yup.string()
    .required('Username tidak boleh kosong')
    .min(3, 'Username minimal 3 karakter')
    .matches(
      /^[a-zA-Z0-9_]+$/,
      'Username hanya boleh berisi huruf, angka, dan underscore',
    ),

  email: Yup.string()
    .email('Email tidak valid')
    .required('Email tidak boleh kosong'),

  password: passwordValidationSchema,

  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Password tidak cocok')
    .required('Konfirmasi password tidak boleh kosong'),
});

export const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Email tidak valid')
    .required('Email tidak boleh kosong'),

  password: Yup.string().required('Password tidak boleh kosong'),
});
