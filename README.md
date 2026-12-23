# Employee Management

A web app to view, add, update and delete employee records, built with HTML, CSS and JavaScript. No installation or build step is needed.

## Features

- Demo sign-in and sign-out (username `admin`, password `admin123`). This is not real security
- Summary cards: total employees, active, on leave and average annual salary (BDT)
- Department filter tags with counts
- Search by name, email or job title
- Sort by name, salary or join date
- Modal editor to add and edit employees, with duplicate email checks
- Confirmation before deleting
- CSV export of the employees currently shown
- Responsive layout for desktop and mobile

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and dialogs |
| `style.css` | Layout, colors and responsive rules |
| `script.js` | Data, CRUD actions, filtering and CSV export |

## How to run

1. Put all the files in the same folder.
2. Open `index.html` in a modern browser.

An internet connection is only used to load the Public Sans font. Without it, a system font is used.

## Data storage

Records are saved in the browser's `localStorage` under the key `employees-bdt`. They stay on that browser and are not sent to a server. Clearing site data removes them.

To return to the sample data, run this in the browser console and reload the page:

```js
localStorage.removeItem('employees-bdt');
```

## Customization

- Departments: edit the `DEPARTMENTS` list in `script.js`.
- Sample records: edit the `sample` list in `script.js`. Saved data takes priority over it.
- Colors: change the variables under `:root` in `style.css`.

## Limitations

This is a front-end project with only a demo login and no server or shared database. Do not use it to store real, sensitive employee information.
