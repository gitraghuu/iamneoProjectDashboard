# Iamneo Project Guidance Live Dashboard

A password-protected, view-only dashboard for faculty and trainers. It shows project guidance data for UG Sem 8 and PG Sem 4 from a Google Sheet.

<img width="1899" height="859" alt="image" src="https://github.com/user-attachments/assets/8905b1f4-076b-44a7-a35c-80bda8f71eaa" />
<img width="1886" height="675" alt="image" src="https://github.com/user-attachments/assets/acbde8e3-1613-4352-9451-4b872ef72b9d" />



## Features

- Overview with project counts, review progress, domains and research types. The UG, PG, team and individual cards open project lists
- Students & Attendance with attendance summary, daily chart, fixed columns and lists for students below 40% or never present
- Project Titles, Review UG, Review PG and External Marks Rubrics tabs
- Student popup with project title, group members and remarks
- Search by name or enrollment number on the table tabs
- Checks the sheet for changes every 60 seconds

## Files

- `index.html`: page structure
- `styles.css`: design
- `app.js`: dashboard logic
- `api/data.js`: Vercel function that checks the password and reads the sheet
- `package.json`: dependencies

## Setup

1. Import this repository into Vercel.
2. Add two environment variables: `SHEET_URL` (Google Sheets link, viewable by anyone with the link) and `DASH_PASSWORD` (at least 16 characters).
3. Deploy. A commit to `main` deploys again.

Never commit the sheet link, the password or files with student data.

## Sheet tab names

Keep these names unchanged: `Students List V3`, `Project Titles Final V3`, `Attendance V3`, `Review UG V3`, `Review PG V3`, `External Marks Rubrics`.
