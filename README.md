# Harmony Piano - Realistic Virtual Piano Application

A modern, feature-rich virtual piano application built with HTML5, CSS3, and vanilla JavaScript.

## Features

### 🎹 Realistic Piano Interface
- 4-octave piano keyboard with realistic white and black keys
- Visual key press animations with shadows and gradients
- Adjustable key size and octave range
- Responsive design for desktop and mobile

### 🔊 High-Quality Audio
- Web Audio API for low-latency playback
- Realistic piano tone generation with harmonics
- Reverb and sustain effects
- Multiple instrument types (Grand, Electric, Soft Piano)
- Adjustable volume and audio effects

### 🎮 Piano Tiles Game
- Falling tiles rhythm game
- Multiple difficulty levels
- Score system with combos and streaks
- Progressive difficulty increase

### 📚 Learn Piano Module
- Structured lessons for beginners
- Interactive exercises with visual guidance
- Progress tracking
- Note identification, scales, chords, and simple songs

### ⚙️ Customization
- Light/Dark theme toggle
- Adjustable key size and labels
- Audio effect controls
- MIDI input support
- Settings persistence

### 🎛️ Additional Features
- Record and playback functionality
- Metronome with adjustable tempo
- Computer keyboard support
- Touch/mouse interaction
- Clean, modern UI with smooth animations

## Project Structure

```
piano-app/
├── index.html              # Main HTML file
├── styles/
│   ├── main.css           # Global styles and theme
│   ├── piano.css          # Piano-specific styles
│   ├── game.css           # Game styles
│   └── learn.css          # Learning module styles
├── scripts/
│   ├── utils.js           # Utility functions
│   ├── audio-engine.js    # Audio processing and playback
│   ├── piano-ui.js        # Piano keyboard rendering and interaction
│   ├── game-engine.js     # Piano Tiles game logic
│   ├── learn-module.js    # Learning system
│   ├── customization.js   # Settings management
│   └── main.js           # Main application controller
├── assets/
│   ├── audio/             # Audio samples (placeholder)
│   ├── images/            # Image assets
│   └── icons/             # Icon assets
└── README.md              # This file
```

## Installation and Setup

### Option 1: Local Development
1. Clone or download the project files
2. Open `index.html` in a modern web browser
3. Click "Enable Audio" when prompted (required for Web Audio API)

### Option 2: Web Server
For best performance, serve the files through a local web server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js with http-server
npx http-server

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Browser Compatibility

- Chrome 60+ (recommended)
- Firefox 60+
- Safari 14+
- Edge 79+
- Mobile Safari (iOS 14+)
- Chrome for Android

## Usage Instructions

### Playing the Piano
- Click/tap piano keys with mouse or touch
- Use computer keyboard keys (A,S,D,F,G,H,J,K for white keys)
- Use W,E,T,Y,U,O,P for black keys
- Adjust octave range using +/- buttons
- Enable sustain for held notes

### Recording and Playback
1. Click the Record button to start recording
2. Play notes on the piano
3. Click Stop when finished
4. Use Play button to listen to your recording
5. Clear button removes the recording

### Learning Mode
1. Navigate to the "Learn" tab
2. Select a lesson from the sidebar
3. Follow the on-screen instructions
4. Practice with visual key guidance
5. Track your progress in the progress bar

### Piano Tiles Game
1. Go to the "Game" tab
2. Select difficulty level
3. Click Start Game
4. Press corresponding keys when tiles reach the bottom
5. Try to achieve high scores and combos

### Customization
1. Open the "Settings" tab
2. Adjust audio settings (piano type, reverb, volume)
3. Change visual settings (theme, key size, labels)
4. Enable MIDI input if you have a MIDI keyboard
5. Settings are automatically saved

## Technical Details

### Audio System
- Uses Web Audio API for high-performance audio
- Generates realistic piano tones with multiple harmonics
- Implements ADSR envelope for natural sound decay
- Includes reverb effect using convolution
- Low-latency playback optimized for real-time performance

### Performance Optimizations
- Lazy loading of audio samples
- Efficient DOM updates using requestAnimationFrame
- Debounced event handlers
- Memory-efficient object pooling for game tiles
- CSS hardware acceleration for animations

### Architecture
- Modular design with separation of concerns
- Event-driven communication between modules
- Singleton pattern for core systems
- Observer pattern for state management
- Factory pattern for object creation

## Keyboard Shortcuts

### Global Shortcuts
- `ESC` - Stop all sounds
- `Ctrl+1` - Switch to Piano tab
- `Ctrl+2` - Switch to Learn tab
- `Ctrl+3` - Switch to Game tab
- `Ctrl+4` - Switch to Settings tab
- `F1` - Show help

### Piano Shortcuts
- `A, S, D, F, G, H, J, K` - White keys
- `W, E, T, Y, U, O, P` - Black keys

### Game Shortcuts
- `A, S, D, F, G, H` - Hit tiles in corresponding lanes

## Development Notes

### Adding New Features
1. **New Instrument Sounds**: Add sample files to `assets/audio/` and update `audio-engine.js` 
2. **Additional Lessons**: Extend the `lessons` object in `learn-module.js` 
3. **New Game Modes**: Create new game classes following the pattern in `game-engine.js` 
4. **UI Themes**: Add new theme variables in `styles/main.css` 

### Building for Production
For production deployment, consider:
1. Minifying CSS and JavaScript files
2. Compressing audio samples
3. Implementing service worker for offline use
4. Adding analytics and error tracking
5. Setting up proper CORS headers

### Code Style
- Uses ES6+ JavaScript features
- Modular class-based architecture
- Comprehensive JSDoc documentation
- Consistent naming conventions
- Error handling and validation

## Known Limitations
- Audio samples are synthetic (replace with real samples for production)
- Mobile Safari has stricter autoplay policies
- MIDI support requires user permission
- Recording feature has basic implementation
- No cloud sync for settings/progress

## Future Enhancements
1. Real piano sample integration
2. Social features (share recordings)
3. Advanced music theory lessons
4. Sheet music display
5. Multi-track recording
6. Export to MIDI/MP3
7. Cloud sync for settings and progress
8. Mobile app versions
9. Teacher/student mode
10. Performance analytics

## Troubleshooting

### Common Issues

**Audio not working:**
- Click anywhere on the page to enable audio context
- Check browser permissions for audio
- Try refreshing the page
- Ensure browser supports Web Audio API

**Game performance issues:**
- Close other browser tabs
- Check if hardware acceleration is enabled
- Try reducing game difficulty
- Ensure browser is up to date

**MIDI not connecting:**
- Check if browser supports Web MIDI API
- Ensure MIDI device is properly connected
- Grant MIDI permissions when prompted
- Try refreshing with MIDI device connected

**Mobile issues:**
- Ensure touch events are enabled
- Check if viewport is properly configured
- Try rotating device to landscape mode
- Clear browser cache if needed

### Debug Information
Press `F12` to open browser console and check for error messages. You can also type `pianoApp.getSystemInfo()` in the console to see system information.

## Credits

Built with:
- Web Audio API
- Vanilla JavaScript (ES6+)
- Modern CSS (Grid, Flexbox, Variables)
- Font Awesome icons
- Google Fonts (Inter, Poppins)

### Libraries and APIs
- Web Audio API - Audio processing
- Web MIDI API - MIDI device support
- Font Awesome - Iconography
- Google Fonts - Typography

## License

This project is provided for educational and demonstration purposes. Feel free to use, modify, and distribute according to your needs.

## Support

For issues or questions:
1. Check browser console for errors
2. Ensure Web Audio API is supported
3. Enable audio permissions in browser settings
4. Try a different browser if issues persist
5. Check the troubleshooting section above

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Development Setup
1. Clone the repository
2. Start a local development server
3. Open browser developer tools
4. Make changes and test
5. Follow existing code style

---

**Enjoy playing! 🎹**
