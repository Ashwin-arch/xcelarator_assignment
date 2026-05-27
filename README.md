# xcelerator_assignment

## Flutter App (todo_app)

A todo app built with Flutter.

### Prerequisites
- [Flutter SDK](https://docs.flutter.dev/get-started/install) installed

### Run on another machine

```bash
cd todo_app
flutter pub get
flutter run
```

This will build and launch the app on a connected device or emulator.

---

## React App (todo_app/todo-app-react)

A todo app built with React + Express backend.

### Structure
- `todo-app-react/` — React frontend (port 3000)
- `todo-app-react/server/` — Express API backend (port 3001)

### Prerequisites
- [Node.js](https://nodejs.org/) installed

### Run on another machine

**1. Start the backend server:**

```bash
cd todo_app/todo-app-react/server
npm install
npm start
```

The API server runs on `http://localhost:3001`.

**2. In a separate terminal, start the React frontend:**

```bash
cd todo_app/todo-app-react
npm install
npm start
```

The frontend runs on `http://localhost:3000` and proxies API requests to the backend.
