# Database

MongoDB is hosted separately (MongoDB Atlas for deployment). Mongoose schemas are in `models/`:

- `Admin` stores the single admin account and its bcrypt-hashed password.
- `Enquiry` stores contact submissions, status and internal notes.

Set `MONGODB_URI` as a private backend environment variable. In Atlas, create a database user, allow the backend host to connect, and use the database user's URI; do not commit credentials or put the URI in frontend files.
