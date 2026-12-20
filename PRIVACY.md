# Privacy Policy

The ধানের ডাক্তার সিমুলেশন (Smart Farmer Simulation) is designed to respect
your privacy. This document explains what data is collected, why, and how it
is used.

## What we collect

We collect only anonymous data needed to improve the service:

- A randomly generated session ID (cannot identify you)
- The language you play in (Bengali or English)
- The game phase you are on (observe, diagnose, measure, think, act)
- The type of interaction (hint request, answer submit, error, phase complete)
- Timestamps of when interactions happen

## What we do NOT collect

We never collect or store:

- Your name, email, phone number, or address
- Your IP address
- Your device information or browser fingerprint
- Your location
- Any personal health or farm information

## Why we collect data

The anonymous data above helps us:

- Identify which game phases players find difficult
- Improve hints and guidance
- Fix errors and make the game more reliable

This data is used solely to provide you a better service. It is not sold,
shared with third parties, or used to build profiles about you.

## Data storage

Data is stored in a Supabase PostgreSQL database (free tier). Writes happen
server-side only; the browser never reads or writes the database directly.
Row Level Security ensures only the server can write this data.

## Your choices

The game works fully offline without any database. Database tracking is
optional and only active when `NEXT_PUBLIC_SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` are configured on the server. If you do not want
any data collected, simply do not configure these variables -- every phase
ships with built-in Bengali hints and the game runs without them.

## Contact

Questions about this privacy policy can be raised as an issue on the project
repository.
