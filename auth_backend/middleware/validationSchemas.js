const { checkSchema } = require('express-validator');

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$/;
const NAME_REGEX = /^[\p{L}\p{M}' -]+$/u;

const registerSchema = checkSchema({
  email: {
    in: ['body'],
    exists: { errorMessage: 'validation/required_field' },
    notEmpty: { errorMessage: 'validation/required_field' },
    isEmail: { errorMessage: 'validation/invalid_email' },
    trim: true,
    normalizeEmail: true,
    isLength: {
      options: { max: 254 },
      errorMessage: 'validation/email_too_long',
    }
  },
  password: {
    in: ['body'],
    exists: { errorMessage: 'validation/required_field' },
    notEmpty: { errorMessage: 'validation/required_field' },
    isLength: {
      options: { min: 8, max: 128 },
      errorMessage: 'validation/password_length_invalid',
    },
    matches: {
      options: PASSWORD_REGEX,
      errorMessage: 'validation/password_weak',
    },
  },
  first_name: {
    in: ['body'],
    optional: {
      options: {
        checkFalsy: true,
      },
    },
    trim: true,
    isLength: {
      options: { min: 2, max: 30 },
      errorMessage: 'validation/first_name_length_invalid',
    },
    matches: {
      options: NAME_REGEX,
      errorMessage: 'validation/invalid_first_name',
    },
  },
  last_name: {
    in: ['body'],
    optional: {
      options: {
        checkFalsy: true,
      },
    },
    trim: true,
    isLength: {
      options: { min: 2, max: 30 },
      errorMessage: 'validation/last_name_length_invalid',
    },
    matches: {
      options: NAME_REGEX,
      errorMessage: 'validation/invalid_last_name',
    },
  },
});

const loginSchema = checkSchema({
  email: {
    in: ['body'],
    exists: { errorMessage: 'validation/required_field' },
    notEmpty: { errorMessage: 'validation/required_field' },
    isEmail: { errorMessage: 'validation/invalid_email' },
    normalizeEmail: true,
    trim: true,
  },
  password: {
    in: ['body'],
    exists: { errorMessage: 'validation/required_field' },
    notEmpty: { errorMessage: 'validation/required_field' },
  },
});

const forgotPasswordSchema = checkSchema({
  email: {
    in: ['body'],
    exists: { errorMessage: 'validation/required_field' },
    notEmpty: { errorMessage: 'validation/required_field' },
    isEmail: { errorMessage: 'validation/invalid_email' },
    normalizeEmail: true,
    trim: true,
  },
});

const resetPasswordSchema = checkSchema({
  password: {
    in: ['body'],
    exists: { errorMessage: 'validation/required_field' },
    notEmpty: { errorMessage: 'validation/required_field' },
    isLength: {
      options: { min: 8, max: 128 },
      errorMessage: 'validation/password_length_invalid',
    },
    matches: {
      options: PASSWORD_REGEX,
      errorMessage: 'validation/password_weak',
    },
  },
});

const changePasswordSchema = checkSchema({
  new_password: {
    in: ['body'],
    exists: { errorMessage: 'validation/required_field' },
    notEmpty: { errorMessage: 'validation/required_field' },
    isLength: {
      options: { min: 8, max: 128 },
      errorMessage: 'validation/password_length_invalid',
    },
    matches: {
      options: PASSWORD_REGEX,
      errorMessage: 'validation/password_weak',
    },
  },
});

module.exports = {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
  forgotPasswordSchema,
  changePasswordSchema
};