# AeroDrill

Race up to three friends on your local network, fly through seven gates in shifting wind, or practice holding altitude and landing on the H. AeroDrill is a keyboard-controlled 3D browser game built with Three.js.

[![AeroDrill gameplay showing gust corrections, banking through gates, and two pilots racing to land](docs/media/AeroDrill-features.gif)](https://raw.githubusercontent.com/qmmughal/drone-training/main/docs/media/AeroDrill-features.mp4)

[**Watch the 25-second feature video**](https://raw.githubusercontent.com/qmmughal/drone-training/main/docs/media/AeroDrill-features.mp4) (720p MP4 with sound) | [Setup and user manual](docs/AeroDrill.pdf)

The video uses scripted controls in the game. Watch the wind arrow change as the drone drifts, then see how it banks and brakes. The second half follows two pilots from the start of a LAN race to the final gate and touchdown.

## Play in your browser

[Launch AeroDrill](https://drone-training-public.vercel.app/) in a desktop browser with WebGL 2 and a keyboard. Press **W** to start. The hosted version includes all three solo exercises and wind settings. [LAN racing](#race-with-friends) uses the local Node server.

### Deploy to Vercel or Cloudflare Pages

| Setting | Vercel | Cloudflare Pages |
| --- | --- | --- |
| Git root directory | Repository root (`./`) | Leave blank for repository root |
| Framework preset | Other | None |
| Build command | `node build.cjs` | `npm run build` |
| Output directory | `dist` | `dist` |

Use `main` for production. Vercel reads the build and output settings from `vercel.json`. For a manual upload, run `npm ci` and `npm run build` from the repository root, then upload only `dist`. The source folder `public` lacks the Three.js modules that the build copies into `dist`.

## Play on Windows

1. Install Node.js 22 or newer with npm. Use a desktop browser with WebGL 2.
2. [Download the project](https://github.com/qmmughal/drone-training/archive/refs/heads/main.zip) and extract the ZIP, or clone this repository.
3. Double-click **Start Drone Training.cmd**. The first run uses `npm ci` to download Three.js. The launcher reuses a healthy instance and opens http://127.0.0.1:8765/.
4. Hold **W** to fly through the first gate. Release the key to brake. Select **Gate circuit** at the top left to switch exercises.
5. Close the tab and double-click **Stop Drone Training.cmd** to end the launcher session. Manually started servers stay running.

### Start from a terminal

```sh
git clone https://github.com/qmmughal/drone-training.git
cd drone-training
npm ci
npm start
```

Open http://127.0.0.1:8765/ and press Ctrl+C in the terminal when finished.

## Race with friends

![Two pilots passing the first gate with shared live standings](docs/media/race.png)

Use a trusted local network. The LAN server listens on all IPv4 interfaces on port 8766 while running. Only the host needs the project.

1. Host double-clicks **Start LAN Race.cmd** or runs `node server.cjs --lan` and opens http://127.0.0.1:8766/.
2. Click the wind reading to set conditions, then **Race** and **Create room**. Share the address for your local network and the six-digit room code.
3. Other players open that address on their computers, click **Race**, enter the code, and choose **Join with code**.
4. With two to four pilots present, the host clicks **Start race**. After the three-second countdown, fly through all seven gates and land on H within five minutes. The fastest valid finish wins.
5. Choose **Leave** to exit early. Escape opens the leave menu while the race continues. Close the tabs and double-click **Stop LAN Race.cmd** on the host, or press Ctrl+C for a manually started server.

The normal launcher also supports separate browser windows on one PC. Use separate computers for independent keyboard control. LAN rooms use HTTP and are designed for trusted players. There is no public matchmaking or relay. A disconnected pilot drops out after 12 seconds. Racing drones can pass through each other.

## Wind and handling

Click the arrow and wind speed to choose **Calm**, **Breeze** (default), or **Gusts**. Changing conditions restarts solo practice. The arrow points where air is moving relative to the camera. The race host's setting applies to everyone.

A gravity and thrust model simulates inertia, tilt response, yaw rate, drag relative to wind and vertical gusts. The controller assists braking and slows descent near the ground. Release movement keys early and tap against the wind to correct drift. For a valid touchdown, land within 2.5 m of the pad centre at less than 1.2 m/s horizontally and less than 1.65 m/s vertically. The HUD speed is total speed. Solo best times are separate for each wind setting.

## Training modes

| Mode | Goal |
| --- | --- |
| Gate circuit | Follow the numbered marker. Pass through all seven rings in order, then brake over the final H and descend. |
| Hover practice | Rise to 3 m above the pad, hold for five consecutive seconds, then land. |
| Free flight | Explore the valley at your own pace. The marker points home. |

The clock starts on your first movement. Personal bests for completed exercises stay in your browser.

## Keyboard controls

| Keys | Action |
| --- | --- |
| W / S | Fly forward / backward |
| A / D | Slide left / right |
| Q / E | Turn left / right |
| Up / Down | Climb / descend |
| C | Switch between chase and first-person views |
| Esc / R | Pause / restart in solo play |

Use the speaker button to enable sound. The game uses assisted braking and altitude hold. Scenery is decorative, and the flight model is simplified for gameplay.

Run `node --test flight.test.mjs` to check flight response, scoring, room limits and a simulated two-player race.
