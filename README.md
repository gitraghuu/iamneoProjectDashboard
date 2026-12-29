# Iamneo Project Guidance Live Dashboard

A password-protected, view-only dashboard for faculty and trainers. It shows project guidance data for UG Sem 8 and PG Sem 4 from a Google Sheet.

## Features

- Overview with attendance summary, charts and a ranked student list
- Students List, Project Titles, Attendance, Review UG, Review PG and External Marks Rubrics tabs
- Student popup with project title and group members
- Search by name or enrollment number
- Checks the sheet for changes every 60 seconds

## Files

- `index.html`: the dashboard page
- `api/data.js`: Vercel function that checks the password and reads the sheet
- `package.json`: dependencies

## Setup

1. Import this repository into Vercel.
2. Add two environment variables: `SHEET_URL` (Google Sheets link, viewable by anyone with the link) and `DASH_PASSWORD` (at least 16 characters).
3. Deploy. A commit to `main` deploys again.

Never commit the sheet link, the password or files with student data.

## Sheet tab names

Keep these names unchanged: `Students List V3`, `Project Titles Final V3`, `Attendance V3`, `Review UG V3`, `Review PG V3`, `External Marks Rubrics`.
