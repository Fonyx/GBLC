# GBLC

A phone-first, illustrated expedition map of the club's season: one stop per monthly catch-up, everyone's trail between them, and an episode card for each month.

## The address

```
https://fonyx.github.io/GBLC/be2703da-74b3-4676-bbd3-07b72fd06997/
```

The root address is a blank decoy page, and every page asks search engines not to index it.

## The password

The site opens on a lock screen. The season data (names, attendance, news, captions) and every photo are committed **only in encrypted form**: `js/data.enc.js` and `media/*.bin`, AES-256-GCM with a key derived by PBKDF2-SHA256 at 600,000 rounds. Photo file names are hashes, so even those reveal nothing. Reading the repo or the page source shows nothing about the club without the password.

- "Remember on this device" keeps people signed in on that browser.
- Add `?lock` to the address to sign a device out.
- Re-locking with a new password signs every device out.

The map artwork and the app code aren't secret, only the data is.

## Updating the season

Needs Node 18+.

```
node tools/unlock.mjs     # asks for the password, writes private/data.js and private/media/
# edit private/data.js, drop new photos into private/media/
node tools/lock.mjs       # asks for the password, rewrites js/data.enc.js and media/
git add -A && git commit -m "Update season" && git push
```

`private/` is git-ignored, so the readable copy never gets committed. To change the password, run `lock.mjs` with the new one.

In `data.js`:

- **Attendance:** each person's `att` list has one entry per episode played (1 = made it, 0 = elsewhere). Add an entry to everyone each month and the map grows by one stop.
- **Episodes:** fill in `title`, `date`, `place`, `host`, `blurb`, `moments` and `photos`. Anything left out shows a [placeholder].
- **Photos:** put images (resized to about 1600 px) in `private/media/` and set `src: 'file.jpg'` on a photo, or `photo: 'file.jpg'` on a person. `lock.mjs` encrypts every photo the data mentions.

## Files

```
index.html                 blank decoy page
<guid>/index.html          lock screen + app shell
<guid>/js/gate.js          password check and decryption
<guid>/js/data.enc.js      encrypted season data
<guid>/media/*.bin         encrypted photos
<guid>/js/app.js           map, trails, play-through, episode sheet
<guid>/css/style.css
<guid>/assets/map.svg      the illustrated map
tools/lock.mjs, unlock.mjs encrypt / decrypt the data
```

## Running locally

```
python3 -m http.server
```

Then open `http://localhost:8000/be2703da-74b3-4676-bbd3-07b72fd06997/`.
