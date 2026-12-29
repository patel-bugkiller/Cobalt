# Cobalt Sextant

A futuristic cobalt-blue physics puzzle browser game built with **HTML5, CSS3, and vanilla JavaScript**. Align cobalt-alloy horizon mirrors, navigate around moving underground shoals, survive magnetic ore tremors, and balance supply throughput across dual output chutes.

## How to Play
1. Open `index.html` in any modern web browser.
2. Select **Level 1: The First Bearing** (complete it to unlock **Level 2: The Magnetic Divide**).
3. Click **ENGAGE SEXTANT** to begin.

## Controls
| Input | Action |
|---|---|
| **Mouse Click / Drag** | Select and rotate a mirror |
| **A / D** or **← / →** | Rotate the selected mirror |
| **Tab** | Switch between Mirror A and Mirror B |
| **Space** | Lock / unlock the selected mirror |
| **R** | Restart the current level |
| **Esc** | Pause / Resume |

## Features
- **Futuristic Cobalt UI**: Glassmorphic HUD bars, glowing cyan beams, status badges, and responsive layout (`@media (max-width: 900px)`).
- **Mirror Alignment & Locking**: Interactive Mirror A & B with live angle readouts and lock support to protect aligned mirrors from tremors.
- **Dual Output Chutes & Balance**: Real-time Chute A and Chute B meters with a live equilibrium balance marker.
- **Hazards**:
  - **Moving Shoals**: Periodic interference zones that slow progress and drain stability when misaligned.
  - **Magnetic Tremors (Level 2)**: Timed tremors that shake unlocked mirrors and pressure stability.
- **Timed Challenge Finale (Level 2)**: 02:00 countdown with dual moving shoals and magnetic ore tremors.
- **Full Menu & Flow**: Main Menu, Level Intro, Pause / Resume / Restart / Main Menu, Level Complete scorecard, and Game Over screens.
- **Scoring & Performance Rank**: Tracks **Accuracy**, **Stability**, **Completion Time**, **Resource Balance**, **Total Score**, and **Rank (`S` / `A` / `B` / `C`)**.

## Project Structure
```text
Cobalt_sextant/
├── index.html   # Game container, HUD bars, and overlay screens
├── style.css    # Cobalt-blue visual theme, meters, modals, and responsive rules
├── game.js      # Game loop, level logic, rendering, input, hazards, and scoring
└── README.md    # Documentation and creation overview
```

## Development Summary
**Cobalt Sextant** was built iteratively across 20 focused steps:
1. Core HTML/CSS/JS game setup
2. Futuristic cobalt-blue UI with glowing beams, mirrors, control panel, and stability meters
3. Reflection physics with incident angles and mirror surface normals
4. Interactive mirror rotation system
5. Keyboard and mouse controls for mirror selection, rotation, and beam locking
6. Sextant bearing navigation system
7. Dual Output Chutes (A & B) with real-time resource balancing
8. Underground shoal obstacles affecting stability and flow
9. Dynamic stability meter responding to hazards and movement
10. Progressive level design
11. Glowing laser beam animation and trails
12. Precision mirror angle measurements and alignment indicators
13. Timed magnetic tremors disturbing unlocked mirrors
14. Beam collision detection with mirrors, obstacles, and targets
15. Web Audio sound effects (laser, mirror ticks, warning alerts, ambient music)
16. Interactive tutorial / guide
17. Timed challenge mode with resource restrictions
18. Pause, Resume, Restart, and Main Menu functionality
19. Scoring system (accuracy, stability, completion time, resource balance, rank)
20. Final syntax verification, responsive CSS polish, and delivery
