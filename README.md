# Headway

A mobile app for mental health support aimed at young people in Geneva, Switzerland. It brings together local resources in one place and helps users find the ones that match their situation.

Built as part of a Bachelor's thesis.

## Features

- 6-step orientation questionnaire to find the most relevant resources
- Filterable resource list (service type, access format, questionnaire results) with search
- Detailed resource page (description, services, practical info, contact)
- Quick access to crisis helplines
- FAQ on mental health by category

## Tech stack

- [Expo](https://expo.dev) / React Native
- [Expo Router](https://docs.expo.dev/router/introduction/) — file-based routing
- [Supabase](https://supabase.com) — PostgreSQL database
- TypeScript

## Running the project

The app connects to a Supabase database. To run it locally, you'll need the project's environment variables in a `.env` file at the root.

**Prerequisites**

- [Node.js](https://nodejs.org/)
- [Expo Go](https://expo.dev/go) on your phone, or Xcode (iOS simulator) / Android Studio (Android emulator)

**Install and start**

```bash
npm install
npx expo start
```

Once Metro is running, press `i` to open in the iOS simulator, `a` for Android, or scan the QR code with Expo Go on your phone.
