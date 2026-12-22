const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Create Schema. An invite is deleted when it is used.
const InviteSchema = new Schema({
  // SHA-256 of the code, which is only shown once.
  _id: {
    type: String,
    required: true,
  },
  invited_by: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  // MongoDB deletes the invite at this time.
  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
  },
});

module.exports = mongoose.model('invite', InviteSchema, 'invites');
