const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Create Schema
const UserSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    favorites: {
      type: Array,
      required: true,
    },
  },
  {
    // Every API response goes through toJSON: never send the password hash.
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  },
);

module.exports = mongoose.model('user', UserSchema, 'users');
