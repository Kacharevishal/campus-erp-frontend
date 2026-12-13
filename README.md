# Campus ERP frontend

React web app for Campus ERP. Super Admin manages schools and the first principal and school administrator. School staff open admission, classes, attendance, homework, marks, fees, notices, and messages according to their permissions. A student or parent sees only that child's notices, attendance, timetable, fees, homework, messages, menus, and profile.

## Run

Start the API first, then in this folder:

```
npm install
npm run dev
```

Open http://localhost:5174. The dev server sends `/api` to http://localhost:8081.

Sign in with an email or a phone. The local Super Admin is `admin@campus.local` / `ChangeMeLocal1`. That account creates a school, then its principal, then its school administrator. The administrator adds staff and the academic year. The principal's home shows attendance, released results, and fee dues. A student or parent uses My school and can switch children. A role whose module is not open yet still sees that message on Home.
