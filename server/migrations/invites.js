const User = require('../models/User');

// Becomes the first admin, and the inviter of everyone from before invites.
const OWNER = 'Sebastian';

// Runs at every start; once everybody has an inviter it changes nothing.
const migrateInvites = async () => {
  const admin =
    (await User.findOne({ admin: true })) ??
    (await User.findOneAndUpdate(
      { username: OWNER },
      { admin: true },
      { returnDocument: 'after' },
    ));
  if (!admin) {
    console.log(`Migration: no user ${OWNER}, so nobody can invite`);
    return;
  }

  const { modifiedCount } = await User.updateMany(
    { invited_by: null }, // null or missing
    { invited_by: admin._id },
  );
  if (modifiedCount) {
    console.log(`Migration: ${modifiedCount} users now invited by ${admin.username}`);
  }
};

module.exports = migrateInvites;
