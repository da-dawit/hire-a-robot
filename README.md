# Hire-a-Robot

A student prototype from the Taejae University civic course with Shenzhen University (December 2026).

Residents post the public jobs they need doing. Robots apply next to simpler machines and people, and must say what they can't do yet. Residents choose. Every robot that isn't chosen is told why, and the reasons are published for robot makers.

Live: https://da-dawit.github.io/hire-a-robot/

Sister service: [Avatar volunteers](https://da-dawit.github.io/avatar-volunteers/)

## What's real

- Quotes are real public comments and interview quotes, translated into English, with links to the originals. Usernames are removed.
- Jobs, applicants, reference numbers and dates are examples.
- What you enter is saved only in your browser (localStorage).

## Build

```
pip install jinja2
python src/build.py path/to/voices.js
```

`src/pages/*.html` are Jinja templates wrapped in `src/base.html`. `assets/app.js` handles the interactive parts. It is plain JavaScript with no dependencies, and it works when the pages are opened from disk.

## Credits

- [GOV.UK Frontend](https://github.com/alphagov/govuk-frontend) v6.6.0, MIT licence, © Crown copyright. The CSS is in `assets/frontend.css`. The GDS Transport font and all GOV.UK branding are removed, and Arial is used instead.
- The page patterns follow the Department for Education's open-source [Apply for teacher training](https://github.com/DFE-Digital/apply-for-teacher-training) service: start page, question pages, check your answers, task list, and decisions with reasons.
- This prototype is not connected to any government or robot company.
