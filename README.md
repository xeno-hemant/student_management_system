# Student Attendance Management System

A browser-based attendance register for classes and sections. Teachers can mark daily attendance, track each student's percentage, spot students falling below the minimum requirement, and export monthly reports. Built with plain HTML, CSS and JavaScript. No framework, no build step, no backend.

## Team

| # | Name |
|---|------|
| 1 | Hemant Gurjar |
| 2 | Manish Kumar Sharma |
| 3 | Gireesh Kumar Haldinya |
| 4 | Goutam Sharma |

## Tech stack

| Layer | Technology |
|-------|------------|
| Structure | HTML5 |
| Styling | CSS3 (custom properties, Grid, Flexbox, light and dark themes) |
| Logic | Vanilla JavaScript (ES5-compatible, single IIFE) |
| Storage | Browser `localStorage` |
| Charts | Hand-drawn inline SVG (no chart library) |
| Fonts | Inter and IBM Plex Mono via Google Fonts |

## Features

**Dashboard**
- Attendance rate for the last 30 days
- Today's present, absent, late and leave counts
- Number of students below the minimum attendance percentage
- Line chart of attendance rate for the last 20 sessions, with the minimum marked
- "Needs attention" list showing, for each defaulter, how many consecutive classes they must attend to reach the minimum
- Recent sessions table with a shortcut to open any session

**Mark attendance**
- Four statuses: Present, Absent, Late, Leave
- Date picker with previous and next day navigation (skips weekends, blocks future dates)
- Search by student name or roll number
- "Mark all present" and "Clear day" (with confirmation)
- Keyboard marking: focus a student, press `P`, `A`, `L` or `E`, and the focus moves to the next student. Arrow keys move between rows and `Backspace` clears a mark.
- Changes are saved automatically

**Students**
- Add, edit and remove students per class
- Roll numbers are validated to be unique within a class
- Per-student attendance percentage with Present, Absent, Late and Leave counts

**Monthly report**
- Student by day grid for any month, with weekends shaded
- Per-student monthly percentage and a daily "attended" total
- Copy the report as CSV and paste it into Excel or Google Sheets

**General**
- Multiple classes, each with its own students and records
- Adjustable minimum attendance percentage (default 75%)
- Sample data included for first-time use, removable from the Students page
- Responsive layout that works on phones
- Automatic light and dark theme

## How attendance is calculated

```
Attendance % = (Present + Late) / (Present + Late + Absent) x 100
```

- Late counts as attended.
- Leave is left out of the total, so approved leave does not reduce a student's percentage.

Classes needed to recover to the minimum `m` (as a fraction):

```
n = ceil((m x total - attended) / (1 - m))
```

## Project structure

```
attendance-system/
├── index.html   # Page layout and markup
├── style.css    # Design tokens, layout, themes, components
├── app.js       # State, storage, views, events
└── README.md
```

## How to run

1. Put `index.html`, `style.css` and `app.js` in the same folder.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).

If your browser does not keep data when opening the file directly, serve the folder locally instead:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Data model

All data is stored in `localStorage` under the key `attendance-register-v1`.

```js
{
  classes:  [{ id, name, subject, days }],
  students: [{ id, classId, roll, name }],
  records:  { [classId]: { [yyyy-mm-dd]: { [studentId]: 'P' | 'A' | 'L' | 'E' } } },
  settings: { threshold: 75, sample: false }
}
```

## Limitations

- Data lives only in the browser it was entered in. Clearing site data removes it, and it does not sync between devices.
- There is no login, so it suits a single teacher on a single device.
- Export is copy-as-CSV only. File download is not included.

## Future scope

- Backend and database for shared access and device sync
- Teacher and admin logins
- Excel and PDF export
- Bulk import of student lists from CSV
- Parent notifications for low attendance
- Subject-wise and semester-wise reports
