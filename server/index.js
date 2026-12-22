const path = require('path');

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

require('dotenv').config({ quiet: true });

const items = require('./routes/api/items');
const users = require('./routes/api/users');
const images = require('./routes/api/images');
const icons = require('./routes/api/icons');
const send = require('./routes/api/send');
const subscribe = require('./routes/api/subscribe');
const invites = require('./routes/api/invites');

const migrateInvites = require('./migrations/invites');

const app = express();

app.use(express.json());
app.use((req, res, next) => {
  req.body ??= {}; // undefined when nothing was sent
  next();
});
app.use(cors());

// DB Config
const db = process.env.MONGO_URI;

//Connect to DB; Mongoose never retries a failed first connection by itself
const connect = () =>
  mongoose
    .connect(db)
    .then(() => console.log('MongoDB Connected'))
    .then(migrateInvites)
    .catch((err) => {
      console.log(err);
      setTimeout(connect, 5000);
    });
connect();

// Use routes
app.use('/api/items', items);
app.use('/api/users', users);
app.use('/api/images', images);
app.use('/api/icons', icons);

app.use('/api/send', send);
app.use('/api/subscribe', subscribe);
app.use('/api/invites', invites);

// Handle production
if (process.env.NODE_ENV === 'production') {
  const publicDir = path.join(__dirname, 'public');
  app.use(express.static(publicDir));

  // Handle Single Page Application (catch-all, after every other route/asset)
  app.use((req, res) => res.sendFile(path.join(publicDir, 'index.html')));
}

const port = process.env.PORT || 5000;

app.listen(port, (err) => {
  if (err) throw err; // Express 5 passes errors such as a used port in here
  console.log(`Server started on port ${port}`);
});
