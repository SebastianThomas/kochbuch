// For an admin who is locked out; everybody else gets a link from the admin.
// kubectl exec -n kochbuch deploy/kochbuch -- node server/reset-link.js <username>
const mongoose = require('mongoose');

require('dotenv').config({ quiet: true });

const User = require('./models/User');
const { createReset } = require('./passwordReset');

const main = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const username = process.argv[2];
  const user = username && (await User.findOne({ username }));
  if (!user) throw new Error(`No user ${username}`);

  const { code } = await createReset(user);
  console.log(`Valid for 24 hours, add it to the address of the site: /#/reset?code=${code}`);
};

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
