# AeroDrill

Fly a quadcopter through seven gates, practice holding altitude, and finish with a landing on the H. AeroDrill is a keyboard-controlled 3D browser game built with Three.js.

![AeroDrill gameplay showing a drone climbing and banking through the first three gates](docs/media/AeroDrill.gif)

[Watch the 720p clip](docs/media/AeroDrill.mp4) | [Open the setup and user manual](docs/AeroDrill.pdf)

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
| Esc / R | Pause / restart |

Use the speaker button to enable sound. The game uses assisted braking and altitude hold. Scenery is decorative, and the flight model is simplified for gameplay.
