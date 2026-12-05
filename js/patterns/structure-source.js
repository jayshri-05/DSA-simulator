export const structureListings={
queue:[
`from collections import deque

def run_queue(ops):
    q = deque()
    for kind, value in ops:
        if kind == "enqueue":
@enqueue             q.append(value)
@empty         elif not q: continue
        elif kind == "dequeue":
@dequeue             removed = q.popleft()
        else:
@peek             front = q[0]
@end     return list(q)`,
`record Operation(String kind, Integer value) {}

static List<Integer> runQueue(List<Operation> ops) {
    Deque<Integer> q = new ArrayDeque<>();
    for (Operation op : ops) {
        if (op.kind().equals("enqueue")) {
@enqueue             q.addLast(op.value());
@empty         } else if (q.isEmpty()) {
            continue;
        } else if (op.kind().equals("dequeue")) {
@dequeue             int removed = q.removeFirst();
        } else {
@peek             int front = q.getFirst();
        }
    }
@end     return new ArrayList<>(q);
}`,
`vector<int> runQueue(const vector<pair<string, int>>& ops) {
    deque<int> q;
    for (const auto& [kind, value] : ops) {
        if (kind == "enqueue") {
@enqueue             q.push_back(value);
@empty         } else if (q.empty()) {
            continue;
        } else if (kind == "dequeue") {
            int removed = q.front();
@dequeue             q.pop_front();
        } else {
@peek             int front = q.front();
        }
    }
@end     return vector<int>(q.begin(), q.end());
}`,
`function runQueue(ops) {
  const q = [];
  let head = 0;
  for (const {type, value} of ops) {
    if (type === 'enqueue') {
@enqueue       q.push(value);
@empty     } else if (head === q.length) {
      continue;
    } else if (type === 'dequeue') {
@dequeue       const removed = q[head++];
    } else {
@peek       const front = q[head];
    }
  }
@end   return q.slice(head);
}`],
tree:[
`# Each node has value, left, and right attributes.
def inorder(root):
    order = []
    def walk(node):
        if node is None: return
@left         walk(node.left)
@visit         order.append(node.value)
@right         walk(node.right)
    walk(root)
@end     return order`,
`static class Node {
    int value;
    Node left, right;
}

static List<Integer> inorder(Node root) {
    List<Integer> order = new ArrayList<>();
    walk(root, order);
@end     return order;
}
static void walk(Node node, List<Integer> order) {
    if (node == null) return;
@left     walk(node.left, order);
@visit     order.add(node.value);
@right     walk(node.right, order);
}`,
`struct Node {
    int value;
    Node *left = nullptr, *right = nullptr;
};
void walk(const Node* node, vector<int>& order) {
    if (!node) return;
@left     walk(node->left, order);
@visit     order.push_back(node->value);
@right     walk(node->right, order);
}
vector<int> inorder(const Node* root) {
    vector<int> order;
    walk(root, order);
@end     return order;
}`,
`function inorder(root) {
  const order = [];
  function walk(node) {
    if (!node) return;
@left     walk(node.left);
@visit     order.push(node.value);
@right     walk(node.right);
  }
  walk(root);
@end   return order;
}`],
avl:[
`class Node:
    def __init__(self, key):
        self.key, self.height = key, 1
        self.left = self.right = None

def height(node):
    return node.height if node else 0

def update(node):
    node.height = 1 + max(height(node.left), height(node.right))

def balance(node):
    return height(node.left) - height(node.right)

def rotate(node, right):
    if right:
        pivot = node.left
        node.left, pivot.right = pivot.right, node
    else:
        pivot = node.right
        node.right, pivot.left = pivot.left, node
    update(node)
    update(pivot)
    return pivot

def insert(node, key):
@insert     if node is None: return Node(key)
@duplicate     if key == node.key: return node
@descend     if key < node.key: node.left = insert(node.left, key)
    else: node.right = insert(node.right, key)
    update(node)
@check     factor = balance(node)
    if abs(factor) <= 1: return node
    right = factor > 1
@inner     if right and balance(node.left) < 0:
        node.left = rotate(node.left, False)
@innerRight     if not right and balance(node.right) > 0:
        node.right = rotate(node.right, True)
@rotate     return rotate(node, right)

def build(keys):
    root = None
    for key in keys: root = insert(root, key)
@end     return root`,
`static class Node {
    int key, height = 1;
    Node left, right;
    Node(int key) { this.key = key; }
}
static int height(Node n) { return n == null ? 0 : n.height; }
static int balance(Node n) { return height(n.left) - height(n.right); }
static void update(Node n) {
    n.height = 1 + Math.max(height(n.left), height(n.right));
}
static Node rotate(Node n, boolean right) {
    Node p = right ? n.left : n.right;
    if (right) { n.left = p.right; p.right = n; }
    else { n.right = p.left; p.left = n; }
    update(n);
    update(p);
    return p;
}
static Node insert(Node n, int key) {
@insert     if (n == null) return new Node(key);
@duplicate     if (key == n.key) return n;
@descend     if (key < n.key) n.left = insert(n.left, key);
    else n.right = insert(n.right, key);
    update(n);
@check     int factor = balance(n);
    if (Math.abs(factor) <= 1) return n;
    boolean right = factor > 1;
@inner     if (right && balance(n.left) < 0) n.left = rotate(n.left, false);
@innerRight     if (!right && balance(n.right) > 0) n.right = rotate(n.right, true);
@rotate     return rotate(n, right);
}
static Node build(int[] keys) {
    Node root = null;
    for (int key : keys) root = insert(root, key);
@end     return root;
}`,
`struct Node {
    int key, height = 1;
    unique_ptr<Node> left, right;
    explicit Node(int key) : key(key) {}
};
using Tree = unique_ptr<Node>;
int height(const Tree& n) { return n ? n->height : 0; }
int balance(const Tree& n) { return height(n->left) - height(n->right); }
void update(Tree& n) {
    n->height = 1 + max(height(n->left), height(n->right));
}
void rotate(Tree& n, bool right) {
    auto& child = right ? n->left : n->right;
    Tree p = move(child);
    if (right) { n->left = move(p->right); p->right = move(n); }
    else { n->right = move(p->left); p->left = move(n); }
    update(right ? p->right : p->left);
    update(p);
    n = move(p);
}
void insert(Tree& n, int key) {
@insert     if (!n) { n = make_unique<Node>(key); return; }
@duplicate     if (key == n->key) return;
@descend     insert(key < n->key ? n->left : n->right, key);
    update(n);
@check     int factor = balance(n);
    if (abs(factor) <= 1) return;
    bool right = factor > 1;
@inner     if (right && balance(n->left) < 0) rotate(n->left, false);
@innerRight     if (!right && balance(n->right) > 0) rotate(n->right, true);
@rotate     rotate(n, right);
}
Tree build(const vector<int>& keys) {
    Tree root;
    for (int key : keys) insert(root, key);
@end     return root;
}`,
`function buildAVL(keys) {
  const height = n => n?.height ?? 0;
  const balance = n => height(n.left) - height(n.right);
  const update = n => {
    n.height = 1 + Math.max(height(n.left), height(n.right));
  };
  function rotate(n, right) {
    const p = right ? n.left : n.right;
    if (right) { n.left = p.right; p.right = n; }
    else { n.right = p.left; p.left = n; }
    update(n);
    update(p);
    return p;
  }
  function insert(n, key) {
@insert     if (!n) return {key, height: 1, left: null, right: null};
@duplicate     if (key === n.key) return n;
@descend     if (key < n.key) n.left = insert(n.left, key);
    else n.right = insert(n.right, key);
    update(n);
@check     const factor = balance(n);
    if (Math.abs(factor) <= 1) return n;
    const right = factor > 1;
@inner     if (right && balance(n.left) < 0) n.left = rotate(n.left, false);
@innerRight     if (!right && balance(n.right) > 0) n.right = rotate(n.right, true);
@rotate     return rotate(n, right);
  }
  let root = null;
  for (const key of keys) root = insert(root, key);
@end   return root;
}`]
};
