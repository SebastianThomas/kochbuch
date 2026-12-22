const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Create Schema
const UserSchema = new Schema(
  {
    // Unique: recipes belong to a username.
    username: {
      type: String,
      required: true,
      unique: true,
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
    // The first admin points to itself.
    invited_by: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    admin: {
      type: Boolean,
      default: false,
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
