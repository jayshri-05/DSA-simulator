# DSA Pattern Playground

An interactive, browser-based simulator for learning how algorithms execute and when to use them. Each step links the current data structure, variable values, explanation, and source line.

## Features

- Thirteen simulators with editable and randomized inputs
- Play, pause, single-step, rewind, reset, and playback speed
- Validated inputs and replayable snapshots generated from the algorithms
- Light and dark themes, a searchable library, and a responsive layout
- Python, Java, C++, and JavaScript reference implementations, with practice problems and complexity notes

Java listings are class members and use `import java.util.*;` where needed. C++ listings use C++17 and relevant standard headers, with standard library names shown unqualified. The simulator itself runs in a modern browser with JavaScript enabled. Complexity notes describe the algorithm, excluding simulator snapshots and visual bookkeeping.

## Supported patterns

| Category | Simulators |
| --- | --- |
| Arrays and strings | Sliding Window, Binary Search, Prefix Sum, Hash Map |
| Stacks and queues | Stack, Queue |
| Trees | Binary Tree (inorder traversal), AVL Tree (balanced insertion) |
| Graphs | Breadth-First Search, Depth-First Search |
| Problem solving | Recursion, Backtracking, Greedy |

## Run locally

The project uses HTML, CSS, and vanilla JavaScript with no build step, package installation, or application backend. From the project directory, serve it over HTTP so the browser can load ES modules.

```sh
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). Run the test suite with Node.js 22 or later.

```sh
node --test tests/simulator.test.mjs
```

## Deploy to GitHub Pages

1. Put the contents of this directory at the root of a GitHub repository and push to its default branch.
2. Under **Settings → Pages**, select **Deploy from a branch**, then the default branch and **/(root)**.
3. Save and open the URL shown by GitHub Pages once deployment completes.

## Structure inputs

- **Queue** accepts comma-separated operations such as `enqueue 4, enqueue -2, peek, dequeue`.
- **Binary Tree** accepts level-order positions such as `8, 3, 10, 1, 6, null, 14`. Use `null` to leave a position empty. A nonempty child must have a nonempty parent.
- **AVL Tree** accepts comma-separated integer keys in insertion order. Duplicate keys are skipped. Try `30, 10, 20` to see a left-right rotation.

## Project structure

- `index.html` defines the three-panel interface.
- `css/styles.css` contains layout, theme, and visualization styles.
- `js/app.js` connects the interface to the simulator.
- `js/simulator.js` manages execution snapshots and playback.
- `js/visualizer.js` renders arrays, stacks, queues, tables, graphs, and trees.
- `js/patterns/` contains algorithm generators, parsers, guides, and reference listings.
- `tests/` verifies expected results, edge cases, snapshot history, and playback.

## Contributing

Open an issue or pull request with the proposed change and an input that shows its behavior. When adding a pattern, include validation, a random input generator, guides and four source listings, and tests for expected and boundary results. Run the test suite and review the layout at narrow and wide widths.

## License

MIT. See [LICENSE](LICENSE).
