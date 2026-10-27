const { checkSchema } = require('express-validator');

const VALID_CATEGORIES = ['bug', 'wrong_info', 'missing_info', 'ux', 'other'];

const submitReportSchema = checkSchema({
  title: {
    in: ['body'],
    exists: { errorMessage: 'validation/title_required' },
    isString: { errorMessage: 'validation/invalid_string' },
    trim: true,
    notEmpty: { errorMessage: 'validation/title_required' },
    isLength: {
      options: { max: 255 },
      errorMessage: 'validation/title_too_long',
    },
  },
  content: {
    in: ['body'],
    exists: { errorMessage: 'validation/content_required' },
    isString: { errorMessage: 'validation/invalid_string' },
    trim: true,
    notEmpty: { errorMessage: 'validation/content_required' },
    isLength: {
      options: { max: 5000 },
      errorMessage: 'validation/content_too_long',
    },
  },
  category: {
    in: ['body'],
    optional: { options: { checkFalsy: true } },
    isString: { errorMessage: 'validation/invalid_string' },
    isIn: {
      options: [VALID_CATEGORIES],
      errorMessage: 'validation/invalid_category',
    },
  },
  email: {
    in: ['body'],
    optional: { options: { checkFalsy: true } },
    isString: { errorMessage: 'validation/invalid_string' },
    trim: true,
    toLowerCase: true,
    isEmail: { errorMessage: 'validation/invalid_email' },
    isLength: {
      options: { max: 254 },
      errorMessage: 'validation/email_too_long',
    },
  },
  source_url: {
    in: ['body'],
    optional: { options: { checkFalsy: true } },
    isString: { errorMessage: 'validation/invalid_string' },
    isLength: {
      options: { max: 2048 },
      errorMessage: 'validation/source_url_too_long',
    },
  },
});

module.exports = { submitReportSchema };