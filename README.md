# Smoothie Recipe Tracker

A lightweight static web app for tracking smoothie ingredients, rotating flavor combinations, and generating grocery reminders.

## Features

- Track daily ingredient usage
- Mark ingredients as enough, low, or out
- Generate a shopping list from low-stock items
- Copy the shopping list to the clipboard
- Download a calendar reminder as an `.ics` file
- View a companion research notes page

## Project Structure

- `index.html` - main tracker UI
- `research.html` - ingredient research companion page
- `style.css` - shared styles
- `script.js` - client-side app logic

## Local Usage

Because this is a static site, you can run it by opening `index.html` directly in a browser.

For the best iPhone experience:

1. Open the page in Safari.
2. Use Share -> Add to Home Screen.
3. Save state locally on the device with the built-in save action.

## Notes

- App state is stored in `localStorage` under the key `smoothieRecipeState`.
- No backend or build step is required.

## Upload to GitHub

After creating a new empty repository on GitHub, run:

```powershell
git remote add origin <your-repo-url>
git add .
git commit -m "Initial commit"
git branch -M main
git push -u origin main
```
