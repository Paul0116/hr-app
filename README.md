# HR Timesheet & Productivity Analytics System

A complete enterprise-level HR timesheet and productivity tracking application built with React, TypeScript, Vite, and Clean Architecture principles.

## ✨ Features

### Dashboard
- **Weekly productivity score** with radial gauge visualization
- **Performance trends** with interactive line charts
- **Hours worked analysis** with bar charts
- **Task completion** pie charts
- **Work location distribution** (Office vs WFH)
- **Pomodoro statistics** tracking
- **Week calendar** with color-coded overview
- **Export functionality** - Excel and PDF reports

### Attendance Module
- Clock in/out with real-time tracking
- Break management (start/stop breaks)
- Work location tagging (Office/WFH)
- Automatic late detection
- Weekly summary (total hours, average, late days)
- 7 days of historical data

### Task Tracker
- Create tasks with title, description, project, duration
- Real-time timer for active task tracking
- Project-based organization
- Priority levels (low, medium, high)
- Completion tracking
- Daily summaries and statistics
- Visual progress indicators

### Pomodoro Timer
- Customizable work/break durations
- Visual countdown with progress bar
- Session history timeline
- Completion statistics
- Auto-progression options
- Settings management

### Productivity Score Engine
Smart algorithm calculating scores based on:
- **Active Hours** (40%) - Working time vs total time
- **Task Completion** (30%) - Completed tasks ratio
- **Pomodoro Consistency** (20%) - Focus session adherence
- **Overtime Adjustment** (10%) - Performance bonus/penalty

## Tech Stack

- **React 18** - Modern UI framework
- **TypeScript** - Type-safe development
- **Vite 7** - Lightning-fast build tool
- **Zustand** - Lightweight state management
- **Zod** - Runtime type validation
- **Tailwind CSS 3** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Recharts** - Data visualization
- **React Router** - Client-side routing
- **date-fns** - Date manipulation
- **Lucide React** - Modern icons
- **xlsx & jspdf** - Export functionality

## Architecture

Clean Architecture with clear separation of concerns:

```
src/
├── core/
│   ├── domain/entities/    # Zod schemas & types
│   ├── usecases/           # Business logic
│   └── utils/              # Helper functions
├── store/                  # Zustand state management
├── features/               # Feature modules (pages)
├── app/                    # App configuration & routing
└── lib/                    # Shared utilities
```

## Getting Started

### Prerequisites
- Node.js 22.12+ or 20.19+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Visit **http://localhost:5174**

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Pages

- **/** - Redirects to dashboard
- **/dashboard** - Analytics and reports
- **/attendance** - Clock in/out and time tracking
- **/tasks** - Task management and timer
- **/pomodoro** - Focus sessions

## Features Highlights

- **Dark Mode Support** - Toggle between light and dark themes
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Smooth Animations** - Powered by Framer Motion
- **Clean UI** - Professional enterprise-ready interface
- **In-Memory Data** - Pre-populated with 7 days of mock data
- **Real-time Updates** - Instant UI updates with Zustand
- **Type-Safe** - Full TypeScript coverage with Zod validation

## Sample Data

The application comes with 7 days of pre-populated mock data including:
- Attendance logs with varying hours and late flags
- Tasks across multiple projects
- Completed Pomodoro sessions
- Calculated productivity scores

## Future Enhancements

- Backend API integration
- User authentication
- Multi-user support with roles
- Manager approval workflows
- Real-time notifications
- Mobile native apps
- Calendar integrations (Google, Outlook)
- Advanced reporting and analytics
- Team performance dashboards
- Goal setting and tracking

## License
