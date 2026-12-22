const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Create Schema
const SessionSchema = new Schema({
  // SHA-256 of the cookie's token: a leaked database contains no usable logins.
  _id: {
    type: String,
    required: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  // MongoDB deletes the session at this time.
  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
  },
});

module.exports = mongoose.model('session', SessionSchema, 'sessions');
