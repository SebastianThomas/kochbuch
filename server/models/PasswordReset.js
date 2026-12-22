const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Create Schema. A reset is deleted when it is used.
const PasswordResetSchema = new Schema({
  // SHA-256 of the code, which is only shown once.
  _id: {
    type: String,
    required: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  // MongoDB deletes the reset at this time.
  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
  },
});

module.exports = mongoose.model(
  'passwordReset',
  PasswordResetSchema,
  'passwordResets',
);
