const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  premium: { type: Boolean, default: false },
}, { timestamps: true });

/** Returns a safe, session-friendly subset of a user document. */
UserSchema.statics.toAPI = (doc) => ({
  username: doc.username,
  premium: doc.premium,
  _id: doc._id,
});

/**
 * Looks up a user by username and verifies the password.
 * Returns the user document on success, null on failure.
 */
UserSchema.statics.authenticate = async (username, password) => {
  const user = await mongoose.model('User').findOne({ username }).exec();
  if (!user) return null;
  const match = await bcrypt.compare(password, user.password);
  return match ? user : null;
};

/** Hashes password before saving whenever it has been modified. */
UserSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

module.exports = mongoose.model('User', UserSchema);
