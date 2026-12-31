# Ismail’s desktop

Open **dist/index.html** in a current browser. Keep the rest of the dist folder beside it. The board works offline. The live Planogram AI editor and external links need an internet connection.

## Explore the board

- Select **read my story** for a short note. Select any of its links for a closer look. Escape returns to the note and then to the desktop.
- Roll the red die for six surprises. Tap the plane on the boarding pass to send it flying.
- **Doodle** draws directly over the desktop. Choose an ink, undo or clear, then select **done**. Keyboard users can use Space to lower or lift the pencil and arrow keys to move. Drawings stay in this tab until you clear them, tidy up or reload. Nothing is uploaded.
- Brush the grass or click **touch grass** to open the larger meadow. Use the arrow keys to move through it, Home to centre and the slider and gust button to play with the breeze. The wind pauses automatically when hidden or when reduced motion is requested.
- Open **notes** in the footer and choose **home** to read about South London. Try tapping the basketball.
- In Boundry, follow **Try the factory example** for a fictional factory example. Drag the slider to change how many circuit boards may need checking. The illustration and numbers contain no customer information.
- Spin the Union LA Air Jordan 1 and try its Black Toe and Storm Blue colourways. The shoe represents Ismail’s favourite pair. It isn't a record of which shoes his bot bought.
- Spin the shop, open the floor plan or choose **Try Planogram AI**. The [live 3D project](https://retail-space-planning-ai.vercel.app/?embed=1) opens beside the story, already stocked. The embedded editor uses the same controls as the standalone app. Hover or tap to identify a product. **Expand editor** gives you more room without reloading. Use **Save** to keep a layout and **Home** to reopen it. Local saves are separate for each site. **Open standalone app** starts a new session on the project’s own domain. No H&B production software, data or layouts are included.
- Select the **AWS** logo under Ismail’s name or the AWS link in the note to open the S3 story. Select **Avatar** to turn the 3D model. In the detail windows, focus a model and use the left and right arrow keys to rotate it. Home restores the starting angle. Devices without WebGL show static pictures.
- Select the dinner photograph for the ramen clip. The caption opens the Whim story and its photos. Select **Demo day** to view the video controls. Audio never starts automatically.
- Open a **Photos** tab and use the arrows or swipe to browse. The ticket opens the move to San Francisco. The **boundry** link beneath Ismail’s name opens the video.
- Click the London clock to switch to San Francisco time. Shuffle the hamster stack, move the cursor quickly over empty space and try **tidy up**. The eyes control the trail. On mobile or with reduced motion they shuffle the stack.
- On desktop you can rearrange the pieces by dragging their borders or labels. On touchscreens each piece stays in its place. The site respects reduced motion preferences.

## Local development

Run these commands in the extracted project with Node.js 20 or later.

```sh
npm ci
npm test
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Visit [the local server](http://127.0.0.1:4173/#board). The folder **dist** is the static website. The build leaves unrelated files alone. To export to a new empty folder, run `node build.mjs path/to/folder`.

| File | What it controls |
| --- | --- |
| page.html and style.css | Board layout, labels, typography and responsive windows |
| stories.js, notebook.js and photos.js | The stories, links, photo selections and captions |
| grass.js and desk.css | Grass, wind controls and notebook styles |
| example.js and example.css | Fictional factory line, illustration and slider |
| doodle.js, flight.js, faces.js and surprise.js | Pencil, paper plane and the six surprises |
| app.js | Navigation, gallery tabs, desktop controls and memes |
| models.js, shop.js, sneaker.js, avatar.js and plan.js | 3D objects and interactions |
| board.test.js and build.mjs | Tests and static export |

Vercel forwards /planogram-app and the editor’s hashed assets to the live Planogram AI deployment. Local exports load the app directly.

The main addresses are #board, #story, #sneakers, #store, #planogram, #aws, #whim, #ramen, #sf, #boundry, #example, #grass, #notes, #home and #basketball.

## Before publishing

The site contains no analytics or backend. Confirm permission to publish third-party images and photos of other people before a public launch. See **sources.txt** and **dist/licenses.txt** for credits and licences.
