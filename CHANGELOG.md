# Changelog

## Latest updates

### Reviews
- Combined Review UG and Review PG into one Reviews menu with UG Review Marks and PG Review Marks buttons.
- Fitted the review tables to the screen width on screens 900 pixels and wider. Long text wraps.
- Hid the "Online Review due to unavailability" comment on the dashboard. The sheet keeps it.

### Project Titles
- Fitted the table to the screen width on screens 900 pixels and wider. Long names, courses and titles wrap.

### External Marks Rubrics
- Removed the Marks Awarded column from the UG and PG views.

### Documentation
- Added an Overview screenshot and updated the feature list in the README.

## Previous updates
- New cleaner design.
- Merged Students List into Students & Attendance and moved it next to Overview.
- Attendance summary and daily chart moved from Overview to Students & Attendance.
- Overview now shows project counts, review progress, domains and research types. Search removed from Overview.
- Project cards on Overview open project lists.
- Low attendance card changed from below 75% to below 40%. It and Never present open student lists.
- Close button moved to the top right of popups.
- Split the page into index.html, styles.css and app.js.

## Earlier changes

### Data source and hosting
- Built an editing dashboard with Microsoft sign-in (replaced).
- Replaced it with a view-only, password-protected dashboard on Vercel.
- Added Google Sheets link support.
- Connected the GitHub repository to Vercel.

### Design
- Added summary cards, attendance ring, daily attendance chart and animations.
- Removed all gradients.
- Renamed the heading to Iamneo Project Guidance Live Dashboard.
- Added the iamneo tab icon.

### Overview
- Student list sorted from highest to lowest attendance.
- Search box moved to the top.
- Student popup with name, enrollment number, project and group members.
- Smaller Close button in the popup.

### Menu and tabs
- Menu order: Overview, Students List, Project Titles, Attendance, Review UG, Review PG, External Marks Rubrics.
- Wider single-line columns for project titles, student names and course or program.

### Project Titles
- Removed the live response link, S.no, Group No, Group Name and Company name.
- Renamed IamNeo Topic to Project Titles.

### Attendance
- Added an Attendance % column. Rows follow S.no order.
- Removed the table heading.
- Dates shown like 28th Dec 2026.
- Columns up to Attendance % stay fixed while dates scroll. On narrow screens only the student name stays fixed.

### Review UG and Review PG
- Redesigned and centred headings.
- Removed the yellow cells instruction.
- Show Offline in review headings.
- Merged and centred group cells.
- Aligned column headers, project numbers and values.
- Project titles left aligned and bold. Student names italic.

### External Marks Rubrics
- Separate UG and PG views.
