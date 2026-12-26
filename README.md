# Affeninsel VR

## Start on your PC
1. Install Node.js 18 or newer (nodejs.org).
2. Unzip, open a terminal in this folder.
3. Run `npm install`, then `npm start`.
4. Open http://localhost:3000 (two tabs are enough to test).

## Play with VR and friends
A headset needs an **https** address, so put the project on a host that runs
Node.js with WebSockets (for example Render):
1. Upload this folder to a GitHub repository (without `node_modules`).
2. Create a new Web Service from it.
3. Build command: `npm install`, start command: `npm start`.
4. Everyone opens the https link, on PC or in the headset browser.

Then choose "Mit Freunden spielen" (PC) or menu > "Raum" (VR), enter the same
code (3 to 8 characters) and press Enter. Up to 6 players per room.

An internet connection is needed, because three.js loads from a CDN.
