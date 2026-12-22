const express = require('express');
const router = express.Router();

const Subscription = require('../../models/Subscription');
const push = require('../../push/push');
const rateLimit = require('../../rateLimit');

// The server sends requests to these addresses, so only real push services.
const PUSH_HOSTS =
  /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.notify\.windows\.com|web\.push\.apple\.com)$/;

const subscribeLimit = rateLimit(30, 60 * 60 * 1000);

const parseSubscription = (text) => {
  try {
    const { endpoint, keys, expirationTime } = JSON.parse(text);
    const url = new URL(endpoint);
    const valid =
      url.protocol === 'https:' &&
      url.port === '' &&
      PUSH_HOSTS.test(url.hostname) &&
      typeof keys.p256dh === 'string' &&
      typeof keys.auth === 'string';
    if (!valid) return null;

    const { p256dh, auth } = keys;
    return { endpoint: url.href, keys: { p256dh, auth }, expirationTime };
  } catch (err) {
    return null;
  }
};

// @route   POST api/subscribe
// @desc    Subscribe a browser to push notifications
// @access  Public
router.post('/', async (req, res) => {
  const subscription = parseSubscription(req.body.pushSub);
  if (!subscription) {
    return res.status(400).json({ err: 'No valid Push Subscription sent' });
  }
  if (!subscribeLimit.take('all')) {
    return res.status(429).json({ err: 'Too many subscriptions' });
  }

  const { endpoint } = subscription;
  await Subscription.updateOne({ endpoint }, subscription, { upsert: true });

  try {
    await push.sendPush(
      JSON.stringify(subscription),
      'Sie bekommen jetzt Benachrichtigungen. ',
    );
    res.status(200).json({ success: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ err });
  }
});

module.exports = router;
