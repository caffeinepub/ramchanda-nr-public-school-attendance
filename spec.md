# RAMCHAND NR PUBLIC SCHOOL Attendance

## Current State
A school attendance app for Class 11th Non-NEET with:
- Login page with school photo, User ID/password authentication
- Attendance marking page (mark boys/girls present/absent/late by date)
- Attendance summary page (student-wise and date-wise views with progress bars)
- Layout with school header photo, nav bar, and footer with address
- Uses school-teal, school-coral, school-amber, school-violet color tokens

## Requested Changes (Diff)

### Add
- **Richer colorful theme**: Update the color palette to use more vibrant, festive OKLCH colors — introduce school-blue, school-pink, school-green, school-orange as additional accent tokens; apply rainbow-style gradients on section headers, stat cards, nav bar, and login card header
- **Best Students / Top Attendance leaderboard section** on the Attendance Summary page: A "Star Students" card showing the top 5 students by attendance percentage (with rank badges using gold/silver/bronze colors, colored avatar circles, and percentage bars in vibrant colors)
- Colorful animated star/trophy icons for top performers (rank 1 = gold, rank 2 = silver, rank 3 = bronze)

### Modify
- `index.css`: Add new school-blue, school-pink, school-green, school-orange OKLCH tokens alongside existing tokens; make app-bg a soft gradient
- `tailwind.config.js`: Register the new color tokens
- `GenderSection.tsx`: Use more vibrant gradient headers; boys = blue-teal, girls = pink-rose with richer gradients
- `AttendanceMarking.tsx`: Stat cards use multi-color scheme (Total=violet, Present=green, Absent=red, Late=orange)
- `AttendanceSummary.tsx`: Overview cards use rainbow gradient scheme; add "Top Students" leaderboard card at the top
- `Layout.tsx`: Nav bar uses a richer rainbow-tinted gradient; active nav links get colorful highlight

### Remove
- Nothing removed

## Implementation Plan
1. Update `index.css` to add new vibrant OKLCH color variables
2. Update `tailwind.config.js` to register new color tokens
3. Update `GenderSection.tsx` for more colorful section headers
4. Update `AttendanceMarking.tsx` stat cards to use multi-color scheme
5. Update `AttendanceSummary.tsx` to add "Top Students" leaderboard and rainbow overview cards
6. Update `Layout.tsx` nav bar with richer colorful styling

## UX Notes
- Keep the UI clean and professional for a school setting
- "Top Students" leaderboard: rank 1=gold trophy, rank 2=silver medal, rank 3=bronze; show name, percentage, colored progress bar
- Only show leaderboard if there are attendance records; otherwise hide it
- Colorful but not garish — use vibrant OKLCH colors with good contrast
