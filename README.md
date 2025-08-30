# AttendEase - Smart Attendance Tracker

This is a Next.js application built with Firebase Studio for tracking student attendance using face recognition and QR code scanning.

## Getting Started

### Running the Development Server

To run the application locally for development and testing, use the following command:

```bash
npm run dev
```

This will start the Next.js development server, and you can view your application at [http://localhost:9002](http://localhost:9002).

The Genkit AI flows can be tested separately using:
```bash
npm run genkit:dev
```

### Building the Application

To create a production-ready build of your application, run:

```bash
npm run build
```

This command compiles the Next.js app and prepares it for deployment.

## Deploying to Firebase

This project is configured for deployment to **Firebase App Hosting**.

To deploy your application and make it live, you will need to have the Firebase CLI installed and be logged into your Firebase account.

1.  **Install Firebase CLI (if you haven't already):**
    ```bash
    npm install -g firebase-tools
    ```

2.  **Login to Firebase:**
    ```bash
    firebase login
    ```

3.  **Deploy the application:**
    In your project's root directory, run the following command:

    ```bash
    firebase apphosting:backends:deploy
    ```
    
    Or even simpler, just run:

    ```bash
    firebase deploy
    ```

After the command completes, the Firebase CLI will provide you with the URL where your live application is hosted.
