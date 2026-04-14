# 🗺️ Algo-Vista - Pathfinding Visualizer

An interactive web-based visualizer for exploring and understanding pathfinding algorithms in real-time.

## Features

- **Multiple Algorithms**: Visualize three popular pathfinding algorithms:
  - **BFS (Breadth-First Search)** ⚡ - Explores all neighbors at the present depth
  - **Dijkstra's Algorithm** 📊 - Finds shortest path with weighted distances
  - **A* Search** 🎯 - Intelligent pathfinding using heuristics

- **Interactive Grid**: 
  - Click to create and remove walls
  - Drag the start node (🟢) and end node (🔴) to any location
  - Real-time algorithm execution as you modify the grid

- **Utility Features**:
  - **Maze Generation**: Auto-generate random mazes
  - **Toggle Visited Cells**: Show/hide explored nodes during pathfinding
  - **Reset Grid**: Clear all walls and return to default start/end positions

- **Visual Feedback**:
  - Color-coded legend showing all cell types
  - Status bar displaying algorithm progress
  - Smooth animations and transitions

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. Clone or download this project
2. Open `index.html` in your web browser
3. Start visualizing pathfinding algorithms!

## How to Use

1. **Set Up Your Grid**:
   - Click any cell to create a wall (walls block pathfinding)
   - Drag the green start node and red end node to desired positions

2. **Run an Algorithm**:
   - Click one of the algorithm buttons (BFS, Dijkstra, or A*)
   - Watch as the algorithm explores the grid and finds the shortest path

3. **Experiment**:
   - Modify walls while an algorithm is running to see real-time updates
   - Use the Maze button to generate random obstacles
   - Toggle visited cell visibility to focus on the final path

4. **Reset**:
   - Click Reset to clear the grid and start over

## Color Legend

| Color | Meaning |
|-------|---------|
| 🟢 Green | Start Node |
| 🔴 Red | End Node |
| ⬛ Dark Gray | Wall |
| 🔵 Cyan | Visited Cells |
| 🟨 Yellow | Shortest Path |

## Project Structure

```
Pathfinding_Project/
├── index.html      # Main HTML structure
├── script.js       # Algorithm implementations and interactivity
├── style.css       # Styling and animations
└── README.md       # This file
```

## Technologies Used

- **HTML5** - Page structure
- **CSS3** - Modern styling with gradients and animations
- **JavaScript (Vanilla)** - Algorithm implementation and DOM manipulation

## Algorithm Details

### BFS (Breadth-First Search)
- Explores nodes level by level
- Guarantees shortest path in unweighted graphs
- Time Complexity: O(V + E)

### Dijkstra's Algorithm
- Finds shortest path in weighted graphs
- Uses a greedy approach with priority queue logic
- Time Complexity: O(V²)

### A* Search
- Uses heuristics (Manhattan distance) for smarter exploration
- More efficient than Dijkstra in most cases
- Time Complexity: O(V²)

## Tips for Best Results

- Start with simple wall patterns to understand each algorithm
- Compare how different algorithms approach the same problem
- Generate a maze and see which algorithm solves it fastest
- Drag nodes while exploring to see live algorithm updates

## License

This project is open source and available for educational purposes.

## Future Enhancements

- Additional algorithms (Greedy Best-First, Bidirectional Search)
- Adjustable grid size
- Animation speed control
- Algorithm statistics and timing comparisons
- Mobile touch support optimization
