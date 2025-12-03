# BJJ Learning Path App with Advanced 3D Visualization and Inverse Kinematics

## Overview
A Brazilian Jiu-Jitsu learning application that provides an interactive technique exploration system with advanced 3D visualizations featuring inverse kinematics, dynamic camera tracking, and refined motion timing. Users can navigate through BJJ techniques using a structured approach, starting from key positions and exploring available transitions through visual cards with realistic animations, accurate 3D motion playback with inverse kinematics and quaternion interpolation, dynamic camera controls with slow-motion replay, and integrated dual-role note-taking capabilities. Application content is in Chinese language.

## Core Features

### Advanced Technique Library with Enhanced Inverse Kinematics Metadata
- Expanded BJJ technique database with comprehensive coverage across all major categories inspired by GrappleMap and gem0303/bjj-training-game repositories
- Each technique includes: unique ID, name, detailed motion description, visual reference, category, difficulty level, step-by-step key points, and advanced inverse kinematics metadata
- Enhanced motion details with 3D coordinates for starting and ending positions using kinematic and position data from GrappleMap with inverse kinematics calculations
- Advanced keyframe animation data with realistic timing, improved quaternion rotation interpolation, and inverse kinematics for smoother joint motion during body movements and positional transitions
- Body posture states, grip transitions, relative limb angles, and balance shift dynamics for accurate BJJ motion representation with enhanced inverse kinematics interpolation
- 3D coordinate system data for realistic spatial representation of techniques with motion direction vectors, improved easing curves, and inverse kinematics joint constraints
- Refined transition timing metadata categorizing moves as explosive, controlled, or static for accurate flow rhythm representation
- Key points broken into sequential steps covering grips, body angles, leverage, timing, and balance shifts for each technique
- Derived and variant techniques that extend or counter the base move for advanced situations
- Clear categorization for derived moves: defense, counter, variation, and advanced applications
- Categories include: standing, guard, mount, side control, back control, submissions, and other positional classifications
- Difficulty levels: beginner, intermediate, advanced for progressive learning organization
- Detailed motion descriptions explaining movement direction, flow, balance shifts, and key execution points
- Technique relationships modeling previous and next possible positions for realistic transitions
- Enhanced descriptive text, explanations, and insights inspired by open instructional resources and gem0303/bjj-training-game repository
- Dynamic linking between descriptive content, key points, and derived moves
- Updated motion key data ensuring correct animation directions, posture changes, and start/end positions reflect actual GrappleMap and BJJ movements

### Interactive Technique Selection with Advanced 3D Motion Visualization and Inverse Kinematics
- Position-based starting interface with key positions: Standing, Seated Guard, Closed Guard, Mount, Side Control, Back Control
- Visual technique cards displaying technique information with enhanced animation previews featuring inverse kinematics
- Advanced 3D visualization system using Three.js and React Three Fiber for realistic BJJ motion playback with inverse kinematics and refined quaternion interpolation
- Enhanced Technique3DViewer with more realistic animations using improved kinematics, inverse kinematics for smoother joint motion, accurate rotation quaternion interpolation, and realistic balance shifts during transitions
- Dynamic camera tracking system with intelligent follow-camera behavior and improved tracking dynamics for optimal viewing angles
- Slow-motion replay toggle functionality for each technique to observe movement details and timing nuances
- Optimized 3D viewer controls with smooth playback, looping capabilities, enhanced camera behavior, pose reset options, and slow-motion controls
- Accurate timing and improved quaternion rotation interpolation between keyframes based on kinematic data from GrappleMap with enhanced easing functions and inverse kinematics
- Enhanced animation metadata integration including body posture states, grip transitions, relative limb angles, and balance shift dynamics with refined inverse kinematics algorithms
- Dynamic 3D model animation in Technique3DViewer component with synchronized motion playback, improved movement dynamics, and inverse kinematics for better observation from both perspectives
- Interactive progression system with smooth animated transitions between positions using direction-based movements with enhanced flow accuracy and timing categorization
- Animated flow between positions with realistic 3D movement transitions, refined transition smoothness, and proper timing rhythm (explosive vs controlled vs static)
- Multiple next move options displayed interactively with 3D previews, interactive controls, and timing indicators
- Visual cues including fading lines and morph animations indicating movement continuity and flow rhythm
- Highlighted current technique with clear visual distinction in 3D space and timing classification
- Branching transition previews showing available next moves with 3D animated demonstrations and timing categories
- Lightweight animations for decision points and technique selection with proper timing feedback
- Loading states and progress indicators for 3D data and animation asset initialization

### Advanced Learning Path Visualization with Synchronized 3D Mindmap Integration and Motion Timing
- Enhanced visual flow diagram with smooth 3D transitions showing current path progression and timing rhythm
- Step-based progression viewer with animated 3D transitions between techniques and timing indicators
- Clear representation of technique transitions with 3D visual movement indicators and flow rhythm categorization
- Level-based progression markers displayed throughout the exploration interface with timing feedback
- Ability to backtrack and explore alternative technique branches with 3D visual feedback and timing analysis
- 3D mindmap/moveflow view displaying technique relationships with synchronized animated transitions between nodes and timing categories
- Interactive 3D connection lines showing direction, flow, and timing rhythm between technique nodes
- Improved layout clarity in exploration mode with enhanced 3D visual hierarchy and timing indicators
- Animated transitions between mindmap nodes with directional indicators, motion synchronization, and timing classification
- ExplorationView, TechniqueExplorer, and MindmapView components synchronized with backend motion data, enhanced animation metadata, and timing information

### Enhanced Dual-Perspective Note System with 3D View Integration and Motion Synchronization
- Built-in dual-perspective note-taking feature with clearly separated "Me" and "Opponent" sections for each technique
- Dedicated input areas for each perspective with distinct visual styling and labeling for improved user experience
- Users can record insights from both roles while watching 3D technique animations with enhanced note organization and motion synchronization
- Dual-role notes displayed in mindmap/moveflow view alongside the 3D visual technique path with proper perspective separation and timing context
- Personal annotations persist per technique and perspective, recalled when revisiting moves with backward compatibility for existing notes
- Notes integrated into TechniqueExplorer and SavedPathView components for seamless learning experience with synchronized dual-perspective display and motion playback
- Visual integration of dual-perspective notes within the technique cards and 3D flow diagrams with clear perspective indicators and timing information
- Side-by-side layout with 3D animation view and dual-role note-taking area for optimal learning workflow with motion synchronization
- Synchronized dual-perspective notes display properly across TechniqueExplorer, SavedPathView, and MindmapView components with motion timing integration
- Backward compatibility maintained for existing notes while storing new note data in dual-perspective format with timing metadata

### Enhanced Technique Content Display with Motion Integration
- Comprehensive descriptive text and explanations for each technique displayed below the animation view with timing context
- Insights inspired by open instructional resources and gem0303/bjj-training-game repository with motion timing analysis
- Dynamic linking between descriptive content, key points, derived moves, and motion timing categories
- Rich technique explanations integrated into the technique exploration interface with timing rhythm information
- Educational content that enhances understanding of BJJ principles, applications, and timing dynamics

### Path Management
- Save and manage custom learning paths built through technique exploration with timing analysis
- Add techniques to personal learning path during exploration with visual confirmation and timing feedback
- Remove techniques from saved paths with smooth animations
- Reorder techniques within saved learning paths with drag-and-drop interface and timing considerations
- Include dual-perspective user notes and timing metadata as part of saved learning paths

### Data Storage
The backend stores:
- Comprehensive structured technique library with step-by-step key points, derived techniques, and timing classifications
- Enhanced 3D coordinate data and kinematic information from GrappleMap for accurate motion representation with refined interpolation parameters and inverse kinematics data
- Advanced keyframe animation data with improved realistic timing, enhanced quaternion rotation interpolation, and inverse kinematics calculations for body movement and positional transitions
- Enhanced animation metadata including body posture states, grip transitions, relative limb angles, balance shift dynamics, and timing rhythm categories with refined inverse kinematics interpolation algorithms
- 3D motion graph structure data for realistic spatial representation with motion direction vectors, improved easing curves, and inverse kinematics constraints
- Refined transition timing metadata categorizing techniques as explosive, controlled, or static for accurate flow rhythm representation
- Updated motion key data ensuring correct animation directions, posture changes, and start/end positions reflect actual GrappleMap and BJJ movements
- 3D model data and animation assets for technique visualization with enhanced movement dynamics and inverse kinematics
- Technique categorization including defense, counter, variation classifications, and timing categories
- User's saved learning paths and technique sequences with timing analysis
- Enhanced dual-perspective user notes and annotations ("Me" and "Opponent") for each technique with backward compatibility for existing notes and timing context
- Technique categories, detailed descriptions, difficulty classifications, visual references, and timing information
- Enhanced descriptive text, explanations, and insights for each technique with timing analysis
- Position transition mappings between techniques with enhanced 3D relationship data and timing classifications
- Derived technique relationships, advanced applications, and timing dynamics

### User Interface
- Enhanced card-based interface with 3D animations for technique selection and exploration featuring timing indicators
- Advanced 3D visual flow representation with animated transitions, movement indicators, and timing rhythm feedback
- Three.js and React Three Fiber integration for realistic 3D technique visualization with accurate BJJ motion, refined inverse kinematics interpolation, and timing analysis
- Enhanced Technique3DViewer with dynamic camera tracking, slow-motion replay toggle, and inverse kinematics for realistic joint motion
- Optimized 3D camera controls with smooth playback, looping, enhanced follow-camera behavior with improved tracking dynamics, slow-motion controls, and pose reset capabilities
- Direction-based 3D transition animations showing realistic body movements with enhanced keyframe interpolation, improved quaternion rotation smoothness, and inverse kinematics
- Interactive multiple move previews with 3D looping animations, interactive controls, and timing categorization
- 3D mindmap/moveflow visualization integrating technique paths with dual-perspective user notes, synchronized animation playback, and timing rhythm indicators
- Animated transitions between 3D mindmap nodes with directional connection lines and timing feedback
- Responsive design optimized for 3D technique browsing with improved visual feedback and timing analysis
- Intuitive navigation with enhanced 3D visual cues, progression markers, and timing indicators
- Integrated 3D animation system for technique visualization and transition flow with dynamic model animation, refined movement dynamics, and inverse kinematics
- Level-based organization with clear difficulty indicators and timing classifications throughout the 3D interface
- Seamless dual-perspective note-taking interface positioned beside 3D views for optimal learning workflow with clearly separated input areas and motion synchronization
- Side-by-side layout combining 3D animation playback with dual-role note-taking capabilities, enhanced perspective organization, and timing context
- Enhanced technique content display with descriptive text, explanations below animation view, and timing information
- Dynamic linking between technique descriptions, key points, derived moves, and timing categories
- Robust loading states and progress indicators to prevent blank screens during 3D data initialization
- Proper content visibility ensuring technique library and exploration interface render correctly on app load
- Automatic technique preloading on application startup with loading feedback and retry mechanisms
- Enhanced AuthWrapper with proper useQuery state handling for success, error, and retry scenarios, ensuring navigation occurs after user profile data or login state resolution
- Fixed loading loop issue with explicit timeout fallback and visibility hooks to break infinite loading states
- Clear retry button display when user profile loading fails with user-friendly error messages
- AppInitializer waits for both profile query resolution and technique preload completion before rendering to prevent state signal conflicts
- Comprehensive error handling for WebGL and 3D instance creation failures in Technique3DViewer with self-healing restart mechanisms
- Sequential data loading in LearningPathPage ensuring technique library loads before main content display with persistent loading states
- Improved 3D scene rendering initialization flow with proper error recovery and fallback mechanisms
- AppInitializer component with automatic preloadTechniques() execution, retry logic for failed requests, and error notifications
- Guaranteed initialization sequence ensuring preloadTechniques() completes successfully before rendering main components
- Robust error and state handling in AppInitializer and AuthWrapper preventing empty views during loading or network delays
- Enhanced Technique3DViewer initialization with guaranteed WebGL renderer creation and scene restoration without silent failures
- Comprehensive fallback mechanisms for all components (ExplorationView, TechniqueExplorer, MindmapView) ensuring visible error messages instead of blank content when technique data is unavailable
- Improved loading state management ensuring proper data flow to all components with visible loading indicators and error recovery
- All user interface content displayed in Chinese language

## Technical Requirements
- All technique data, key points, derived techniques, enhanced 3D coordinates with refined interpolation parameters and inverse kinematics data, advanced keyframe animation data with improved realistic timing and enhanced quaternion rotation interpolation, enhanced animation metadata with refined inverse kinematics algorithms, timing classifications, relationships, 3D model data, dual-perspective user notes with backward compatibility, and descriptive content are persisted in the backend
- Frontend handles enhanced interactive technique selection with accurate 3D animations using Three.js and React Three Fiber with refined movement dynamics and inverse kinematics
- Integration of kinematic and position data from GrappleMap for realistic BJJ motion representation with enhanced interpolation, easing, and inverse kinematics calculations
- Enhanced animation metadata including body posture states, grip transitions, relative limb angles, balance shift dynamics, and timing rhythm with improved inverse kinematics algorithms
- 3D motion graph structure implementation for realistic spatial technique representation with motion vectors, refined easing curves, and inverse kinematics constraints
- Comprehensive pre-loaded technique library with GrappleMap-inspired content structure, detailed 3D motion data with enhanced inverse kinematics interpolation, and updated motion key data
- Enhanced 3D animation system for position transitions, multiple move previews, and visual feedback with accurate keyframe interpolation, improved quaternion rotation smoothness, and inverse kinematics
- Advanced Technique3DViewer with dynamic camera tracking, slow-motion replay toggle, inverse kinematics for realistic joint motion and balance shifts, WebGL failure detection, and self-healing rendering restart mechanisms
- Optimized 3D camera controls and advanced animation playback capabilities with smooth playback, looping, enhanced follow-camera behavior with improved tracking dynamics, slow-motion controls, and pose reset functionality
- Integrated dual-perspective note-taking system with 3D mindmap visualization capabilities, synchronized animation playback, timing integration, and clearly separated input areas for "Me" and "Opponent" perspectives
- 3D animated transitions between mindmap nodes with directional indicators, motion synchronization, and timing feedback
- Technique3DViewer component with dynamic 3D model animation synchronized with backend motion data, enhanced animation metadata, refined movement dynamics, inverse kinematics, and comprehensive error handling
- ExplorationView, TechniqueExplorer, MindmapView, and SavedPathView components properly synchronized with animation playback, enhanced dual-perspective notes display, and timing integration
- Enhanced technique content display with descriptive text, dynamic linking capabilities, and timing information
- Fixed AuthWrapper component with proper useQuery state management handling success, error, and retry states to ensure navigation happens after user profile data or login state is resolved
- Resolved loading loop issue with explicit timeout fallback mechanisms and visibility hooks to break infinite loading states
- AppInitializer updated to wait for both profile query resolution and technique preload completion before rendering, preventing conflicts between state signals
- Clear retry button functionality when user profile loading fails with user-friendly Chinese error messages
- Content visibility fixes ensuring proper rendering of technique library and exploration interface with persistent loading indicators
- Backward compatibility for existing notes while implementing dual-perspective note storage format with timing metadata
- Refined transition timing integration for moves to highlight flow rhythm (explosive vs controlled vs static) across all components
- Updated motion key data for all preloaded techniques to ensure correct animation directions, posture changes, and start/end positions reflect actual GrappleMap and BJJ movements
- AppInitializer system with automatic technique preloading, retry logic for failed requests, and user-friendly error notifications
- Enhanced AuthWrapper with animated loading indicators and non-blocking UI during authentication delays, with proper query state resolution
- Comprehensive error handling and recovery mechanisms for WebGL and 3D rendering failures with fallback options
- Sequential loading logic in LearningPathPage and other main pages to ensure proper data initialization order with persistent loading states
- Improved 3D scene creation and rendering initialization flow with error detection and self-healing capabilities
- Comprehensive error boundaries and fallback mechanisms for all 3D components
- Critical initialization sequencing fixes in AuthWrapper, AppInitializer, and ExplorationView to prevent blank screen loading failures
- Guaranteed preloadTechniques() execution with retry and fallback data population logic before rendering main content
- Enhanced Technique3DViewer initialization with WebGL context loss handling and automatic renderer restart on misconfiguration
- Proper technique library rendering on load with default camera and scene creation ensuring 3D animations display without blocking errors
- Robust frontend loading logic ensuring proper app initialization after authentication and preload attempts, eliminating blank screens and infinite loading loops
- Guaranteed preloadTechniques() execution on initial load with proper data passing to ExplorationView and LearningPathPage components
- Enhanced error and state handling in AppInitializer and AuthWrapper preventing empty views during loading or network delays with timeout mechanisms
- Fixed Technique3DViewer initialization ensuring WebGL renderer creation and scene restoration without silent failures
- Comprehensive fallback mechanisms for all components ensuring visible error messages instead of blank content when data is unavailable
- No authentication system required for this initial version
- Single-user application focused on guided 3D technique exploration with progressive difficulty learning, enhanced dual-perspective annotation capabilities, and advanced motion timing analysis
- Application content in Chinese language
