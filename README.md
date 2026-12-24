# Battle Plan party games

A website version of the party games that works on any phone or computer. No Claude account needed.

## Put it on GitHub Pages (one time, about 5 minutes)

1. On github.com, create a new repository named `battle-plan`.
2. Open the repository and choose **Add file > Upload files**.
3. Unzip `battle-plan-site.zip`, then drag all the files inside it (not the folder itself) into the upload box. Click **Commit changes**.
4. Go to **Settings > Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, the branch to **main**, and the folder to **/ (root)**. Click **Save**.
5. After a minute or two, the site is live at `https://YOUR-USERNAME.github.io/battle-plan/`.

## On party day

1. On the TV or laptop, open the site and tap **Host a party**. A 4-letter code shows at the top.
2. On each phone, open the same link, type the code, and tap **Join**.
   - Shortcut: add `?code=ABCD` to the end of the link and send that, so phones join on their own.
3. On each phone's board, tap the player's name under **Who's playing on this phone?**
4. Pick games on the host screen. Phones follow along, and turns pop up on the right phone.

## Good to know

- Every device needs internet. Phones don't have to be on the same Wi-Fi.
- Phones connect through PeerJS's free public connection service. If it's ever down, tap **Just play on this device** and run everything from one screen.
- Scores and the roster are saved on the host device for that party code.
- A GitHub Pages site is public: anyone with the link can open it.
- `peerjs.min.js` is the open-source PeerJS library (MIT license, see `PEERJS-LICENSE.txt`).
