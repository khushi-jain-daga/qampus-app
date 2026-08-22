# Qampus

> A mobile campus-intelligence prototype for JECRC University students.

[![Expo](https://img.shields.io/badge/Expo-54-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

Qampus explores how a university's fragmented information can become one student-friendly mobile experience. The current prototype combines campus navigation, panoramic location discovery, hostel exploration and a campus-focused AI assistant.

![Qampus campus map](assets/images/drone_map.jpg)

## Core experiences

- Campus dashboard with announcements and quick actions
- Automatically moving aerial campus hero
- Interactive, zoomable campus map with fixed location pins
- Panoramic views for academic blocks, library, cafeteria and common areas
- Hostel discovery with search and boys/girls filters
- Hostel detail views with fees, facilities and prototype availability data
- Qampus AI assistant for campus-related questions
- Expo Router navigation with Android, iOS and web support

## Prototype status

Qampus is an active product prototype, not an official university application. Timetable, room availability, hostel vacancies, admission actions and some announcements currently use demonstration data. The AI screen also depends on a development knowledge endpoint.

## Tech stack

| Area | Technology |
|---|---|
| Application | React Native, Expo 54, TypeScript |
| Routing | Expo Router |
| Navigation | React Navigation |
| Interface | Expo Image, Linear Gradient, Vector Icons, Reanimated |
| AI prototype | Google Gemini SDK with a campus knowledge source |
| Targets | Android, iOS and static web export |

## Run locally

### Prerequisites

- Node.js 20 or later
- npm
- Expo Go, Android Studio or Xcode for native testing

```bash
git clone https://github.com/khushi-jain-daga/qampus-app.git
cd qampus-app
npm install
npx expo start
```

Use the terminal options to launch Android, iOS or web.

```bash
npm run android
npm run ios
npm run web
```

## Development configuration

The AI prototype expects access to a campus knowledge endpoint. Replace local development addresses with an accessible backend URL when testing on a physical device.

API credentials must never be shipped inside a mobile client. Route Gemini requests through a protected backend or serverless function and load secrets only from server-side environment variables.

## Roadmap

- Secure backend proxy for AI requests
- Authenticated student profiles
- University-managed announcements and timetable data
- Searchable syllabus and campus knowledge retrieval
- Live room and hostel availability integrations
- Accessibility and device-level QA
- Production Android and iOS release pipeline

## Disclaimer

This repository is an independent educational prototype. It is not an official JECRC University product, and displayed operational information should not be treated as authoritative.
