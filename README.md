# Parking Simulation

Interactive two-lane access proposal for BVM Warehouse 01. The view from the road shows an exit on the left and an entrance on the right.

## Run the demo

Open `index.html` in a modern browser. The site is static and has no build step.

1. Compare **Raised island** with **Direct mount**. Toggle **Markings** to preview the optional road paint.
2. Select **Entrance** or **Exit**, choose a sample plate and select **Send truck**.
3. For a denied truck, choose **Register plate** and **Retry check**, or **Clear truck**. A registered truck passes and the barrier lowers after it clears the lane.
4. When the lanes are empty, use **Close night gate** to see its travel path. Reopen it before testing another truck.
5. Open **Equipment guide** or select a device in the plan to inspect its function.

## Scope

The customer can build the raised concrete island and arrange road painting. The proposed installation covers the parking equipment. The illustrations are concept views. Confirm the gate travel, clearances and mounting surface on site.

## Data and operation

ANPR, HikCentral, both radar types and the gate movements are simulated. There is no connection to a live device or server. Use fictional test plates. Entries are stored in the current browser when local storage is available and can be removed from **HikCentral plates**.

## Files

- `index.html` contains the layout, site diagram and truck artwork.
- `app.js` handles the animation, simulated plate list and equipment guide.
- `style.css` controls the desktop and mobile layout.
- The four JPEG files show AI-edited views of both mounting options with and without lane markings.
- `THIRD-PARTY-NOTICES.txt` contains the Lucide icon license and credits.
