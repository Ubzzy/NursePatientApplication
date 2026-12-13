# Nurse Patient Portal

![Nurse dashboard with alerts, patients and quick actions](screenshot.jpg)

A full-stack web app that connects patients with their nurses between visits. Patients log heart health readings and COVID-19 symptoms and can send an emergency alert. Nurses see alerts, patient vitals and check-ins on one dashboard, and publish daily health tips.

**Live demo:** https://nursepatient.netlify.app

| Role | Email | Password |
| --- | --- | --- |
| Nurse | `nurse@demo.com` | `Demo1234!` |
| Patient | `patient@demo.com` | `Demo1234!` |

The login page also has one-click demo buttons. The demo runs on a free server, so the first login after a quiet spell can take up to a minute.

## Features

**Patients**
- Send an emergency alert that shows up on the nurse dashboard
- Log vitals (blood pressure, cholesterol, max heart rate, ECG and more) and see their history
- Submit a COVID-19 symptom check-in
- Read a random health tip of the day, and play short health games

**Nurses**
- Dashboard with open alerts, patient count, tips and recent COVID check-ins
- Resolve patient alerts
- Browse patients and view each patient's vital records
- Record vitals and COVID check-ins for a patient
- Create, edit and delete health tips
- Add new patient and nurse accounts

**Security**
- Passwords hashed with bcrypt
- JWT login, checked on every request, with nurse-only and patient-only views

## Tech stack

- **Front end:** React 18, React Router, Apollo Client, React Bootstrap
- **Back end:** Node.js, Express, GraphQL (express-graphql), Mongoose
- **Database:** MongoDB Atlas
- **Hosting:** Netlify (front end) and Render (API)

## Run it locally

You need Node.js 18 or newer and a MongoDB database (local or a free Atlas cluster).

```bash
# API
cp .env.example .env        # then fill in DB_URI and the two secrets
npm install --legacy-peer-deps
npm start                   # http://localhost:4000/graphql

# Front end (in a second terminal)
cd react-client
npm install
npm start                   # http://localhost:3000
```

On first start the API creates the demo accounts and sample data (see `server/seed.js`).

## Project structure

```
server.js              Express + GraphQL entry point
server/graphql/        GraphQL schema and auth middleware
server/models/         Mongoose models (users, vitals, alerts, tips, COVID check-ins)
server/seed.js         Demo accounts and sample data
react-client/src/      React app (login, nurse and patient dashboards, tips, vitals)
```

## Credits

Built as a Group 4 team project for COMP308 (Emerging Technologies) at Centennial College, then updated and deployed in 2026.
