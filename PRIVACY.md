# Privacy Policy

The ধানের ডাক্তার সিমুলেশন (Smart Farmer Simulation) is designed to respect
your privacy. This document explains what data is collected, why, and how it
is used.

## What we collect

The game does not currently send gameplay interaction data to a database.
Although this repository contains Supabase database helpers and a schema, no
game or API flow calls those helpers. Configuring the Supabase environment
variables alone does not activate tracking.

## What we do NOT collect

We never collect or store:

- Your name, email, phone number, or address
- Your IP address
- Your device information or browser fingerprint
- Your location
- Any personal health or farm information

## How data is used

We do not currently collect gameplay interaction data for analytics or service
improvement.

## Data storage

The Supabase schema and server-side helper code are present in the repository,
but the game does not currently write sessions or phase events to Supabase.
The browser does not read or write this database.

## Your choices

The game works fully without a database. Database tracking is currently
inactive, even if `NEXT_PUBLIC_SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` are configured on the server.

## Contact

Questions about this privacy policy can be raised as an issue on the project
repository.
