# Smart Timetable Manager - Walkthrough

This project is a web-based platform for automated academic timetable generation using a Genetic Algorithm.

## Features
- **Dashboard**: Overview of system statistics.
- **Faculty Management**: Add, view, and delete faculty members.
- **Course Management**: Add courses and assign them to faculty.
- **Room Management**: Manage classrooms and labs.
- **Automated Generation**: Run the Genetic Algorithm to produce conflict-free timetables.
- **Visualization**: View generated timetables in a grid format.

## Tech Stack
- **Frontend**: Next.js 14 (React), Tailwind CSS, Lucide Icons.
- **Backend**: Next.js API Routes.
- **Database**: SQLite with Prisma ORM.
- **Algorithm**: Genetic Algorithm implemented in TypeScript.

## How to Run

1.  **Navigate to the project directory**:
    ```bash
    cd web-platform
    ```

2.  **Install dependencies** (if not already done):
    ```bash
    npm install
    ```

3.  **Initialize Database**:
    ```bash
    npx prisma migrate dev --name init
    ```

4.  **Start the Development Server**:
    ```bash
    npm run dev
    ```

5.  **Open Browser**:
    Go to [http://localhost:3000](http://localhost:3000)

## Usage Guide

1.  **Add Data**: Go to the "Faculty", "Courses", and "Rooms" pages to populate the database. You need at least one of each to generate a schedule.
2.  **Generate**: Go to the "Generate" page and click "Start Generation".
3.  **View Results**: The system will display the best timetable found.

## Project Structure
- `src/app`: Pages and API routes.
- `src/components`: UI components (Sidebar, Forms, Grid).
- `src/lib`: Core logic (Genetic Algorithm, DB client).
- `prisma`: Database schema.
