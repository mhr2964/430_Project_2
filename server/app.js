const path = require('path');
const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const { createClient } = require('redis');
const RedisStore = require('connect-redis').default;
const { connect } = require('./db.js');
const router = require('./router.js');

const app = express();

// Connect to MongoDB at startup — crash fast if unavailable
connect().catch((err) => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Redis session store
const redisClient = createClient({ url: process.env.REDIS_URL });
redisClient.connect().catch(console.error);

app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  },
}));

// Handlebars — json helper safely embeds objects in script tags
app.engine('handlebars', engine({
  helpers: {
    // Escaping <, >, & prevents </script> injection when embedding JSON in HTML
    json: (ctx) => JSON.stringify(ctx)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026'),
  },
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, '../views'));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Static files from /hosted
app.use(express.static(path.join(__dirname, '../hosted')));

// Routes
app.use('/', router);

// Global error handler — catches anything forwarded via asyncHandler's next(err)
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  return res.status(500).json({ error: 'An internal server error occurred.' });
});

module.exports = app;
