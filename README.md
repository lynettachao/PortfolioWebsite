# Lynetta Chao — Portfolio

A static site written in plain HTML, CSS and JavaScript, with no build step.

## Preview locally
From this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Where to edit
| What | Where |
|---|---|
| All page text (bio, projects, experience) | `index.html`. Search for `TODO` |
| Colors and fonts | the `:root` block at the top of `css/styles.css` |
| Headshot | `assets/images/headshot.jpg` (portrait, about 4:5) |
| Project images | `assets/images/project-1.jpg`, and so on (about 16:10) |
| Résumé | `assets/resume.pdf` |
| Contact form | make a free form at https://formspree.io and replace `YOUR_FORM_ID` in `index.html` |

To add a project, copy one `<li>…</li>` block inside `<ol class="cases">`. Give every other project `case--flip` so the image alternates sides.
To add a job, copy one `<li class="entry">…</li>` inside `<ol class="ledger">`.
