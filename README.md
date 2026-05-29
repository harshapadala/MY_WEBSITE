# Sri Engineering Works Business Website Backend

This is the backend server for the Sri Engineering Works business website, built with Node.js, Express, and MongoDB.

## Features

- Serves the static frontend files
- Handles contact form submissions with email notifications
- Handles quote request submissions with email notifications
- Stores data in MongoDB database
- Email notifications for new inquiries and quotes

## Installation

1. Make sure you have Node.js installed (version 14 or higher)
2. Install MongoDB locally or use MongoDB Atlas
3. Run `npm install` to install dependencies

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
MONGODB_URI=mongodb://localhost:27017/business-website
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Running the Server

```bash
npm start
```

The server will run on http://localhost:3000

## API Endpoints

- `POST /api/contact` - Submit contact inquiry
- `POST /api/quote` - Submit quote request

## Database

The application uses MongoDB to store:
- Contact inquiries
- Quote requests

## Email Notifications

Email notifications are sent to `info@sriengineeringworks.in` for each form submission. Configure your SMTP settings in the `.env` file.

## Development

For development, you can run:
```bash
npm run dev
```

## Troubleshooting

- If port 3000 is busy, set the PORT environment variable: `PORT=3001 npm start`
- Check the console for error messages
- Ensure MongoDB is running if using local installation
- For Gmail SMTP, use an app password instead of your regular password