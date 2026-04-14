// ========================================
// PATHFINDING VISUALIZER - CLEAN VERSION
// ========================================

const gridContainer = document.getElementById('grid-container');
const ROWS = 20;
const COLS = 20;

// State tracking for drag and drop
let isDragging = null; // null, 'start', or 'end'

// ===== INITIALIZATION =====
function createGrid() {
    gridContainer.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.id = `cell-${r}-${c}`;

            // ===== WALL TOGGLE (regular click) =====
            cell.onclick = (e) => {
                // Only toggle walls if not dragging and not on start/end
                if (isDragging === null && !cell.classList.contains('start') && !cell.classList.contains('end')) {
                    cell.classList.toggle('wall');
                }
            };

            // ===== DRAG START =====
            cell.addEventListener('mousedown', (e) => {
                if (cell.classList.contains('start')) {
                    isDragging = 'start';
                    e.preventDefault();
                } else if (cell.classList.contains('end')) {
                    isDragging = 'end';
                    e.preventDefault();
                }
            });

            // ===== DRAG MOVE (mouseenter on new cell) =====
            cell.addEventListener('mouseenter', (e) => {
                if (isDragging === null) return; // Not dragging, ignore
                
                // Prevent dropping on wall, end node (when dragging start), or start node (when dragging end)
                if (cell.classList.contains('wall')) return;
                if (isDragging === 'start' && cell.classList.contains('end')) return;
                if (isDragging === 'end' && cell.classList.contains('start')) return;
                
                // Find and SAFELY remove the previous node of this type
                const previousNode = document.querySelector(`.${isDragging}`);
                if (previousNode && previousNode !== cell) {
                    previousNode.classList.remove(isDragging);
                }
                
                // Add the dragging class to the new cell ONLY if it doesn't already have it
                if (!cell.classList.contains(isDragging)) {
                    cell.classList.add(isDragging);
                }
            });

            // ===== DRAG END =====
            cell.addEventListener('mouseup', () => {
                if (isDragging !== null) {
                    // Verify the node is in a valid position after drag ends
                    const draggedNode = document.querySelector(`.${isDragging}`);
                    if (draggedNode) {
                        // Final validation: ensure it's not on wall or invalid cell
                        if (draggedNode.classList.contains('wall')) {
                            // Move back to default position if somehow landed on wall
                            draggedNode.classList.remove(isDragging);
                            if (isDragging === 'start') {
                                document.getElementById('cell-5-5').classList.add('start');
                            } else {
                                document.getElementById('cell-15-15').classList.add('end');
                            }
                        } else if (isDragging === 'start' && draggedNode.classList.contains('end')) {
                            // Move back if somehow on end node
                            draggedNode.classList.remove(isDragging);
                            document.getElementById('cell-5-5').classList.add('start');
                        } else if (isDragging === 'end' && draggedNode.classList.contains('start')) {
                            // Move back if somehow on start node
                            draggedNode.classList.remove(isDragging);
                            document.getElementById('cell-15-15').classList.add('end');
                        }
                    }

                    // Auto-run last algorithm if one was previously executed
                    if (lastAlgorithm === 'bfs') {
                        bfs();
                    } else if (lastAlgorithm === 'dijkstra') {
                        dijkstra();
                    } else if (lastAlgorithm === 'astar') {
                        astar();
                    }
                }
                isDragging = null;
            });

            gridContainer.appendChild(cell);
        }
    }

    // Set initial start and end positions
    document.getElementById('cell-5-5').classList.add('start');
    document.getElementById('cell-15-15').classList.add('end');
}

// Global mouseup listener to ensure drag stops even if cursor leaves grid
document.addEventListener('mouseup', () => {
    if (isDragging !== null) {
        // Validate and clean up any duplicate nodes
        validateNodeUniqueness();
    }
    
    isDragging = null;
});

// Optional: Auto-run last algorithm after dragging
let lastAlgorithm = null;

function setLastAlgorithm(algo) {
    lastAlgorithm = algo;
}

// ===== UTILITY FUNCTIONS =====
function clearVisuals() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.classList.remove('visited', 'path');
    });
    document.getElementById('algorithmStatus').textContent = 'Ready to run';
}

// Ensure only one start and one end node exist on the grid
function validateNodeUniqueness() {
    const startNodes = document.querySelectorAll('.start');
    const endNodes = document.querySelectorAll('.end');
    
    // Keep only the first start node
    if (startNodes.length > 1) {
        for (let i = 1; i < startNodes.length; i++) {
            startNodes[i].classList.remove('start');
        }
    }
    
    // Keep only the first end node
    if (endNodes.length > 1) {
        for (let i = 1; i < endNodes.length; i++) {
            endNodes[i].classList.remove('end');
        }
    }
}

// Helper: Manhattan Distance for A* (optimal for grid)
function manhattanDistance(r1, c1, r2, c2) {
    return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

// Helper: Check if a node is adjacent to a wall (for path smoothing)
function isNearWall(r, c) {
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let [dr, dc] of directions) {
        let nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            let cell = document.getElementById(`cell-${nr}-${nc}`);
            if (cell && cell.classList.contains('wall')) {
                return true;
            }
        }
    }
    return false;
}

// Helper: Reconstruct and draw path ONLY after destination reached
async function drawFinalPath(parentMap, endKey, startKey) {
    let path = [];
    let current = endKey;

    // Reconstruct path backwards from destination
    while (current !== null && current !== startKey) {
        path.unshift(current);
        current = parentMap.get(current);
    }

    // Animate path drawing smoothly one by one with proper timing
    for (let coordKey of path) {
        let cell = document.getElementById(`cell-${coordKey}`);
        if (cell && !cell.classList.contains('start') && !cell.classList.contains('end')) {
            cell.classList.add('path');
            // Smooth staggered delay for path animation
            await new Promise(res => setTimeout(res, 20));
        }
    }
}

// ===== BFS ALGORITHM =====
async function bfs() {
    setLastAlgorithm('bfs');
    validateNodeUniqueness(); // Ensure clean state
    clearVisuals();
    document.getElementById('algorithmStatus').textContent = 'Running BFS...';

    const startNode = document.querySelector('.start');
    const endNode = document.querySelector('.end');
    const startCoords = startNode.id.split('-').slice(1).map(Number);
    const endCoords = endNode.id.split('-').slice(1).map(Number);
    const startKey = `${startCoords[0]}-${startCoords[1]}`;
    const endKey = `${endCoords[0]}-${endCoords[1]}`;

    let queue = [startKey];
    let visited = new Set([startKey]);
    let parentMap = new Map();
    parentMap.set(startKey, null);

    while (queue.length > 0) {
        let current = queue.shift();
        let [r, c] = current.split('-').map(Number);

        // Small delay before marking for smooth wave effect
        await new Promise(res => setTimeout(res, 8));

        // Mark as visited (cyan with wave animation) - ONLY during search phase
        let cell = document.getElementById(`cell-${current}`);
        if (!cell.classList.contains('start') && !cell.classList.contains('end')) {
            cell.classList.add('visited');
        }

        // Check if destination reached
        if (current === endKey) {
            // Draw path ONLY after reaching destination
            await drawFinalPath(parentMap, endKey, startKey);
            document.getElementById('algorithmStatus').textContent = 'Path found!';
            return;
        }

        // Explore neighbors
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (let [dr, dc] of directions) {
            let nr = r + dr, nc = c + dc;
            let nKey = `${nr}-${nc}`;
            let nCell = document.getElementById(`cell-${nKey}`);

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS &&
                !visited.has(nKey) && nCell && !nCell.classList.contains('wall')) {

                visited.add(nKey);
                parentMap.set(nKey, current);
                queue.push(nKey);
            }
        }
    }

    document.getElementById('algorithmStatus').textContent = 'No path found!';
}

// ===== DIJKSTRA'S ALGORITHM =====
async function dijkstra() {
    setLastAlgorithm('dijkstra');
    validateNodeUniqueness(); // Ensure clean state
    clearVisuals();
    document.getElementById('algorithmStatus').textContent = 'Running Dijkstra...';

    const startNode = document.querySelector('.start');
    const endNode = document.querySelector('.end');
    const startCoords = startNode.id.split('-').slice(1).map(Number);
    const endCoords = endNode.id.split('-').slice(1).map(Number);
    const startKey = `${startCoords[0]}-${startCoords[1]}`;
    const endKey = `${endCoords[0]}-${endCoords[1]}`;

    let distances = new Map();
    let previousMap = new Map();
    let unvisited = new Set();

    // Initialize all nodes
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            let key = `${r}-${c}`;
            distances.set(key, Infinity);
            previousMap.set(key, null);
            unvisited.add(key);
        }
    }

    distances.set(startKey, 0);

    while (unvisited.size > 0) {
        // Find unvisited node with minimum distance
        let minDist = Infinity;
        let current = null;

        for (let coord of unvisited) {
            if (distances.get(coord) < minDist) {
                minDist = distances.get(coord);
                current = coord;
            }
        }

        if (minDist === Infinity || current === null) break;

        unvisited.delete(current);
        
        // Small delay before marking for smooth wave effect
        await new Promise(res => setTimeout(res, 8));

        let [r, c] = current.split('-').map(Number);

        // Mark as visited (cyan with wave animation) - ONLY during search phase
        let cell = document.getElementById(`cell-${current}`);
        if (!cell.classList.contains('start') && !cell.classList.contains('end')) {
            cell.classList.add('visited');
        }

        // Check if destination reached
        if (current === endKey) {
            // Draw path ONLY after reaching destination
            await drawFinalPath(previousMap, endKey, startKey);
            document.getElementById('algorithmStatus').textContent = 'Path found!';
            return;
        }

        // Explore neighbors
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (let [dr, dc] of directions) {
            let nr = r + dr, nc = c + dc;
            let nKey = `${nr}-${nc}`;

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && unvisited.has(nKey)) {
                let nCell = document.getElementById(`cell-${nKey}`);
                if (!nCell.classList.contains('wall')) {
                    // Calculate cost (with optional wall penalty for smoother paths)
                    let cost = 1;
                    if (isNearWall(nr, nc)) cost += 0.1; // Slight penalty near walls

                    let newDist = distances.get(current) + cost;

                    if (newDist < distances.get(nKey)) {
                        distances.set(nKey, newDist);
                        previousMap.set(nKey, current);
                    }
                }
            }
        }
    }

    document.getElementById('algorithmStatus').textContent = 'No path found!';
}

// ===== A* ALGORITHM =====
async function astar() {
    setLastAlgorithm('astar');
    validateNodeUniqueness(); // Ensure clean state
    clearVisuals();
    document.getElementById('algorithmStatus').textContent = 'Running A*...';

    const startNode = document.querySelector('.start');
    const endNode = document.querySelector('.end');
    const startCoords = startNode.id.split('-').slice(1).map(Number);
    const endCoords = endNode.id.split('-').slice(1).map(Number);
    const startKey = `${startCoords[0]}-${startCoords[1]}`;
    const endKey = `${endCoords[0]}-${endCoords[1]}`;

    let openSet = new Set([startKey]);
    let cameFromMap = new Map();
    let gScore = new Map();
    let fScore = new Map();

    // Initialize all nodes
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            let key = `${r}-${c}`;
            gScore.set(key, Infinity);
            fScore.set(key, Infinity);
        }
    }

    gScore.set(startKey, 0);
    let heuristicStart = manhattanDistance(startCoords[0], startCoords[1], endCoords[0], endCoords[1]);
    fScore.set(startKey, heuristicStart);

    while (openSet.size > 0) {
        // Find node in openSet with lowest fScore
        let current = null;
        let lowestF = Infinity;

        for (let node of openSet) {
            if (fScore.get(node) < lowestF) {
                lowestF = fScore.get(node);
                current = node;
            }
        }

        let [r, c] = current.split('-').map(Number);

        // Small delay before marking for smooth wave effect
        await new Promise(res => setTimeout(res, 8));

        // Mark as visited (cyan with wave animation) - ONLY during search phase
        let cell = document.getElementById(`cell-${current}`);
        if (!cell.classList.contains('start') && !cell.classList.contains('end')) {
            cell.classList.add('visited');
        }

        // Check if destination reached
        if (current === endKey) {
            openSet.delete(current);
            // Draw path ONLY after reaching destination
            await drawFinalPath(cameFromMap, endKey, startKey);
            document.getElementById('algorithmStatus').textContent = 'Path found!';
            return;
        }

        openSet.delete(current);

        // Explore neighbors
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (let [dr, dc] of directions) {
            let nr = r + dr, nc = c + dc;
            let nKey = `${nr}-${nc}`;
            let nCell = document.getElementById(`cell-${nKey}`);

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !nCell.classList.contains('wall')) {
                // Standard movement cost
                let tentativeGScore = gScore.get(current) + 1;

                if (tentativeGScore < gScore.get(nKey)) {
                    cameFromMap.set(nKey, current);
                    gScore.set(nKey, tentativeGScore);

                    // Manhattan Distance heuristic for natural path movement
                    let h = manhattanDistance(nr, nc, endCoords[0], endCoords[1]);
                    fScore.set(nKey, tentativeGScore + h);

                    openSet.add(nKey);
                }
            }
        }
    }

    document.getElementById('algorithmStatus').textContent = 'No path found!';
}

// ===== UTILITY FUNCTIONS =====
function generateMaze() {
    clearVisuals();
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        if (!cell.classList.contains('start') && !cell.classList.contains('end')) {
            if (Math.random() < 0.3) {
                cell.classList.add('wall');
            }
        }
    });
    document.getElementById('algorithmStatus').textContent = 'Maze generated!';
}

function toggleVisited() {
    const cells = document.querySelectorAll('.cell.visited');
    const toggleBtn = document.getElementById('toggleText');

    cells.forEach(cell => {
        if (cell.style.opacity === '0') {
            cell.style.opacity = '1';
        } else {
            cell.style.opacity = '0';
        }
    });

    toggleBtn.textContent = toggleBtn.textContent === 'Hide Visited' ? 'Show Visited' : 'Hide Visited';
}

// ===== RESET FUNCTION - Clears everything except start/end =====
function resetGrid() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        // Remove ALL visualization classes
        cell.classList.remove('visited', 'path', 'wall');
        // Reset opacity to visible
        cell.style.opacity = '1';
    });

    // Ensure start and end are present
    document.getElementById('cell-5-5').classList.add('start');
    document.getElementById('cell-15-15').classList.add('end');

    // Reset UI
    document.getElementById('algorithmStatus').textContent = 'Grid reset!';
    document.getElementById('toggleText').textContent = 'Hide Visited';
}

// ===== INITIALIZATION =====
createGrid();