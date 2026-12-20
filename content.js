/*
 * Course content. Each topic has:
 *   id, title, category, level, summary, body (HTML string), quiz (array of questions)
 * A question: { q, options: [..], answer: index, explain }
 */
window.CS_TOPICS = [
  {
    id: "binary",
    title: "Binary & Number Systems",
    category: "Foundations",
    level: "Beginner",
    summary: "How computers represent numbers, text and everything else using bits.",
    body: `
      <p>Every piece of data in a computer is stored as a sequence of <strong>bits</strong>: each bit is either 0 or 1. Groups of 8 bits form a <strong>byte</strong>.</p>
      <h3>Positional notation</h3>
      <p>In base 2, each position is a power of two. The binary number <code>1011</code> means:</p>
      <pre><code>1·8 + 0·4 + 1·2 + 1·1 = 11</code></pre>
      <h3>Hexadecimal</h3>
      <p>Hex uses base 16 (digits 0–9 and A–F). One hex digit maps to exactly four bits, which makes memory addresses and colour codes easier to read: <code>0xFF</code> is 255.</p>
      <h3>Two's complement</h3>
      <p>Signed integers are usually stored in two's complement. To negate a number, invert all bits and add one. This makes addition work the same for signed and unsigned values.</p>
      <pre><code class="lang-js">(5).toString(2)        // "101"
parseInt("ff", 16)    // 255
(-5 >>> 0).toString(2) // 32-bit two's complement of -5</code></pre>
    `,
    quiz: [
      { q: "What is 1101 in decimal?", options: ["11", "13", "15", "9"], answer: 1, explain: "8 + 4 + 0 + 1 = 13." },
      { q: "How many bits does one hexadecimal digit represent?", options: ["2", "4", "8", "16"], answer: 1, explain: "16 = 2^4, so one hex digit covers four bits." },
      { q: "What is 0xFF in decimal?", options: ["127", "255", "256", "300"], answer: 1, explain: "F = 15, so FF = 15·16 + 15 = 255." }
    ]
  },
  {
    id: "algorithms",
    title: "Algorithms & Complexity",
    category: "Algorithms",
    level: "Beginner",
    summary: "How to describe a method precisely and measure how its cost grows with input size.",
    body: `
      <p>An <strong>algorithm</strong> is a finite, unambiguous sequence of steps that solves a problem. We judge algorithms by how their running time (or memory) grows as the input size <em>n</em> grows.</p>
      <h3>Big-O notation</h3>
      <ul>
        <li><code>O(1)</code>: constant, e.g. reading an array element by index</li>
        <li><code>O(log n)</code>: halving the problem each step, e.g. binary search</li>
        <li><code>O(n)</code>: one pass, e.g. finding the maximum</li>
        <li><code>O(n log n)</code>: efficient sorting, e.g. merge sort</li>
        <li><code>O(n²)</code>: nested loops, e.g. bubble sort</li>
      </ul>
      <h3>Binary search</h3>
      <pre><code class="lang-js">function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}</code></pre>
      <p>The array must be sorted. Each comparison discards half the remaining candidates, so at most about log₂ n + 1 steps are needed.</p>
    `,
    quiz: [
      { q: "What is the time complexity of binary search on a sorted array?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 1, explain: "Each step halves the search range." },
      { q: "Which growth rate is fastest for large n?", options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"], answer: 3, explain: "n² grows faster than the others as n increases." },
      { q: "What must be true before you can use binary search?", options: ["The array must be empty", "The array must be sorted", "The array must contain only numbers", "The array must have odd length"], answer: 1, explain: "Binary search relies on order to discard half the array." }
    ]
  },
  {
    id: "data-structures",
    title: "Core Data Structures",
    category: "Data Structures",
    level: "Beginner",
    summary: "Arrays, linked lists, stacks, queues, hash tables and trees, and when to use each.",
    body: `
      <p>A <strong>data structure</strong> organises data so that certain operations are efficient. Choosing the right one is often the most important decision in a program.</p>
      <table>
        <thead><tr><th>Structure</th><th>Access</th><th>Search</th><th>Insert/Delete</th></tr></thead>
        <tbody>
          <tr><td>Array</td><td>O(1)</td><td>O(n)</td><td>O(n)</td></tr>
          <tr><td>Linked list</td><td>O(n)</td><td>O(n)</td><td>O(1) at a known node</td></tr>
          <tr><td>Hash table</td><td>—</td><td>O(1) average</td><td>O(1) average</td></tr>
          <tr><td>Balanced BST</td><td>O(log n)</td><td>O(log n)</td><td>O(log n)</td></tr>
        </tbody>
      </table>
      <h3>Stacks and queues</h3>
      <p>A <strong>stack</strong> is last-in, first-out (LIFO), used for function calls and undo history. A <strong>queue</strong> is first-in, first-out (FIFO), used for task scheduling and breadth-first search.</p>
      <h3>Hash tables</h3>
      <p>A hash function maps a key to a bucket index. Collisions are handled by chaining or open addressing. A good hash function keeps the average lookup at O(1).</p>
    `,
    quiz: [
      { q: "Which structure is LIFO?", options: ["Queue", "Stack", "Linked list", "Heap"], answer: 1, explain: "A stack returns the most recently added item first." },
      { q: "What is the average lookup time in a hash table?", options: ["O(n)", "O(log n)", "O(1)", "O(n²)"], answer: 2, explain: "A good hash function spreads keys so each bucket holds few items." },
      { q: "Which structure is typically used for breadth-first search?", options: ["Stack", "Queue", "Array of constants", "Binary heap only"], answer: 1, explain: "BFS visits nodes level by level, which a FIFO queue provides." }
    ]
  },
  {
    id: "programming",
    title: "Programming Fundamentals",
    category: "Programming",
    level: "Beginner",
    summary: "Variables, control flow, functions and the ideas shared by most languages.",
    body: `
      <p>Most mainstream languages share the same building blocks: values, variables, operators, conditionals, loops and functions.</p>
      <h3>Functions</h3>
      <p>A function takes inputs, does work, and returns a result. Pure functions always return the same output for the same input and have no side effects, which makes them easy to test and reason about.</p>
      <pre><code class="lang-js">// pure: same input, same output, no side effects
const add = (a, b) => a + b;

// impure: reads and writes outside state
let total = 0;
const addToTotal = (n) => { total += n; return total; };</code></pre>
      <h3>Recursion</h3>
      <p>A recursive function calls itself on a smaller problem and must have a base case to stop.</p>
      <pre><code class="lang-js">function factorial(n) {
  if (n <= 1) return 1;       // base case
  return n * factorial(n - 1); // smaller problem
}</code></pre>
    `,
    quiz: [
      { q: "What is a pure function?", options: ["A function with no parameters", "A function that always gives the same output for the same input and has no side effects", "A function written in a pure language", "A function that only returns numbers"], answer: 1, explain: "Purity means deterministic output and no observable side effects." },
      { q: "What does every recursive function need to avoid infinite recursion?", options: ["A global variable", "A base case", "A loop", "A return type"], answer: 1, explain: "The base case stops the chain of recursive calls." }
    ]
  },
  {
    id: "os",
    title: "Operating Systems",
    category: "Systems",
    level: "Intermediate",
    summary: "Processes, threads, scheduling, memory management and the kernel's role.",
    body: `
      <p>An <strong>operating system</strong> manages hardware for applications and provides abstractions: processes, files, memory and devices.</p>
      <h3>Processes and threads</h3>
      <p>A <em>process</em> has its own address space. Threads inside one process share memory, so they are cheaper to create but need synchronisation (locks, semaphores) to avoid race conditions.</p>
      <h3>Virtual memory</h3>
      <p>Each process sees a private, contiguous address space. The memory management unit translates virtual addresses to physical frames through page tables. Pages not in RAM are loaded from disk on a <em>page fault</em>.</p>
      <h3>Scheduling</h3>
      <p>The scheduler decides which runnable thread gets the CPU next. Round-robin gives each thread a fixed time slice, which balances fairness and responsiveness.</p>
    `,
    quiz: [
      { q: "What do threads inside one process share?", options: ["Nothing", "Their address space", "Their stack only", "Their file descriptors only"], answer: 1, explain: "Threads share memory within a process; each has its own stack." },
      { q: "What happens on a page fault?", options: ["The program crashes immediately", "The OS loads the missing page from disk", "The CPU halts", "The page table is deleted"], answer: 1, explain: "The OS brings the needed page into RAM and resumes the process." }
    ]
  },
  {
    id: "networks",
    title: "Computer Networks",
    category: "Systems",
    level: "Intermediate",
    summary: "How data travels across the internet, from the layered model to HTTP.",
    body: `
      <p>Networks are built in layers, so each layer solves one problem and relies on the one below it. The TCP/IP model has four: link, internet, transport and application.</p>
      <h3>Key protocols</h3>
      <ul>
        <li><strong>IP</strong> addresses and routes packets between networks.</li>
        <li><strong>TCP</strong> provides reliable, ordered delivery using acknowledgements and retransmission.</li>
        <li><strong>UDP</strong> is connectionless and fast, used for streaming and DNS queries.</li>
        <li><strong>HTTP</strong> is a request/response protocol on top of TCP (or QUIC).</li>
      </ul>
      <h3>What happens when you load a page</h3>
      <ol>
        <li>DNS resolves the domain name to an IP address.</li>
        <li>A TCP connection (and usually TLS) is established.</li>
        <li>The browser sends an HTTP request and receives a response.</li>
        <li>The page's resources are fetched and rendered.</li>
      </ol>
    `,
    quiz: [
      { q: "Which protocol provides reliable, ordered delivery?", options: ["UDP", "IP", "TCP", "ARP"], answer: 2, explain: "TCP guarantees delivery and ordering via acknowledgements." },
      { q: "What does DNS do?", options: ["Encrypts traffic", "Translates names to IP addresses", "Routes packets", "Stores web pages"], answer: 1, explain: "DNS maps human-readable names to addresses." }
    ]
  },
  {
    id: "databases",
    title: "Databases & SQL",
    category: "Data",
    level: "Intermediate",
    summary: "Relational data, queries, joins, indexes and transactions.",
    body: `
      <p>A <strong>relational database</strong> stores data in tables. SQL lets you describe the result you want, and the query planner works out how to get it.</p>
      <pre><code class="lang-sql">SELECT students.name, courses.title
FROM enrolments
JOIN students ON students.id = enrolments.student_id
JOIN courses  ON courses.id  = enrolments.course_id
WHERE courses.level = 'Beginner';</code></pre>
      <h3>Indexes</h3>
      <p>An index is a sorted structure (usually a B-tree) that speeds up lookups at the cost of extra writes and storage. Index columns you filter or join on often.</p>
      <h3>Transactions (ACID)</h3>
      <p>Atomicity, Consistency, Isolation and Durability guarantee that groups of changes either all succeed or all roll back, even when crashes or concurrent users are involved.</p>
    `,
    quiz: [
      { q: "What does the A in ACID stand for?", options: ["Availability", "Atomicity", "Access", "Accuracy"], answer: 1, explain: "Atomicity means a transaction is all-or-nothing." },
      { q: "What is the main benefit of an index?", options: ["It makes writes faster", "It speeds up lookups", "It removes the need for tables", "It encrypts data"], answer: 1, explain: "Indexes trade extra write cost for much faster reads." }
    ]
  }
];

window.CS_GLOSSARY = [
  { term: "Abstraction", def: "Hiding complex details behind a simpler interface." },
  { term: "Bit", def: "The smallest unit of data, either 0 or 1." },
  { term: "Cache", def: "A small, fast store that keeps copies of frequently used data." },
  { term: "Compiler", def: "A program that translates source code into machine code ahead of execution." },
  { term: "Deadlock", def: "A state where processes wait forever for resources held by each other." },
  { term: "Hash function", def: "A function that maps input of any size to a fixed-size value, used by hash tables." },
  { term: "Latency", def: "The delay between a request and its response." },
  { term: "Recursion", def: "A function solving a problem by calling itself on smaller inputs." },
  { term: "Race condition", def: "A bug where the result depends on the unpredictable timing of concurrent operations." },
  { term: "Virtual memory", def: "An abstraction giving each process its own address space, backed by RAM and disk." }
];
