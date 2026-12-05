import {structureListings} from './structure-source.js';
// A keyed line represents the operation shown in the corresponding trace frame.
// These reference implementations omit visualization bookkeeping.
const listings = {
...structureListings,
fixed: [
`def max_window(a, k):
    total, best = 0, float("-inf")
    for i, x in enumerate(a):
@add         total += x
        if i >= k:
            total -= a[i - k]
@best         if i >= k - 1: best = max(best, total)
@end     return best`,
`static long maxWindow(int[] a, int k) {
    long sum = 0, best = Long.MIN_VALUE;
    for (int i = 0; i < a.length; i++) {
@add         sum += a[i];
        if (i >= k) sum -= a[i - k];
@best         if (i >= k - 1) best = Math.max(best, sum);
    }
@end     return best;
}`,
`long long maxWindow(const vector<int>& a, int k) {
    long long sum = 0, best = LLONG_MIN;
    for (int i = 0; i < int(a.size()); ++i) {
@add         sum += a[i];
        if (i >= k) sum -= a[i - k];
@best         if (i >= k - 1) best = max(best, sum);
    }
@end     return best;
}`,
`function maxWindow(a, k) {
  let sum = 0, best = -Infinity;
  for (let i = 0; i < a.length; i++) {
@add     sum += a[i];
    if (i >= k) sum -= a[i - k];
@best     if (i >= k - 1) best = Math.max(best, sum);
  }
@end   return best;
}`],
binary: [
`def binary_search(a, target):
    l, r = 0, len(a) - 1
    while l <= r:
        m = l + (r - l) // 2
@found         if a[m] == target: return m
@low         if a[m] < target: l = m + 1
@high         else: r = m - 1
@end     return -1`,
`static int binarySearch(int[] a, int target) {
    int l = 0, r = a.length - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
@found         if (a[m] == target) return m;
@low         if (a[m] < target) l = m + 1;
@high         else r = m - 1;
    }
@end     return -1;
}`,
`int binarySearch(const vector<int>& a, int target) {
    int l = 0, r = int(a.size()) - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
@found         if (a[m] == target) return m;
@low         if (a[m] < target) l = m + 1;
@high         else r = m - 1;
    }
@end     return -1;
}`,
`function binarySearch(a, target) {
  let l = 0, r = a.length - 1;
  while (l <= r) {
    const m = l + Math.floor((r - l) / 2);
@found     if (a[m] === target) return m;
@low     if (a[m] < target) l = m + 1;
@high     else r = m - 1;
  }
@end   return -1;
}`],
prefix: [
`def build_prefix(a):
    prefix = [0]
    for value in a:
@build         prefix.append(prefix[-1] + value)
    return prefix

def range_sum(prefix, left, right):
@end     return prefix[right + 1] - prefix[left]`,
`static long[] buildPrefix(int[] a) {
    long[] p = new long[a.length + 1];
    for (int i = 0; i < a.length; i++)
@build         p[i + 1] = p[i] + a[i];
    return p;
}
static long rangeSum(long[] p, int l, int r) {
@end     return p[r + 1] - p[l];
}`,
`vector<long long> buildPrefix(const vector<int>& a) {
    vector<long long> p{0};
@build     for (int x : a) p.push_back(p.back() + x);
    return p;
}
long long rangeSum(const vector<long long>& p, int l, int r) {
@end     return p[r + 1] - p[l];
}`,
`function buildPrefix(a) {
  const p = [0];
@build   for (const x of a) p.push(p[p.length - 1] + x);
  return p;
}
function rangeSum(p, l, r) {
@end   return p[r + 1] - p[l];
}`],
hash: [
`def two_sum(a, target):
    seen = {}
    for i, x in enumerate(a):
        need = target - x
@found         if need in seen: return (seen[need], i)
@store         seen[x] = i
@end     return None`,
`static int[] twoSum(int[] a, long target) {
    Map<Long, Integer> seen = new HashMap<>();
    for (int i = 0; i < a.length; i++) {
        long need = target - a[i];
@found         if (seen.containsKey(need)) return new int[]{seen.get(need), i};
@store         seen.put((long) a[i], i);
    }
@end     return null;
}`,
`optional<pair<int, int>> twoSum(const vector<int>& a, long long target) {
    unordered_map<long long, int> seen;
    for (int i = 0; i < int(a.size()); ++i) {
        long long need = target - a[i];
@found         if (seen.count(need)) return pair{seen.at(need), i};
@store         seen[a[i]] = i;
    }
@end     return nullopt;
}`,
`function twoSum(a, target) {
  const seen = new Map();
  for (let i = 0; i < a.length; i++) {
    const need = target - a[i];
@found     if (seen.has(need)) return [seen.get(need), i];
@store     seen.set(a[i], i);
  }
@end   return null;
}`],
brackets: [
`def valid_brackets(s):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in "([{":
@push             stack.append(ch)
        elif not stack or stack[-1] != pairs.get(ch):
@reject             return False
        else:
@pop             stack.pop()
@end     return not stack`,
`static boolean validBrackets(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    String open = "([{", close = ")]}";
    for (char ch : s.toCharArray()) {
        if (open.indexOf(ch) >= 0) {
@push             stack.push(ch);
        } else {
            int i = close.indexOf(ch);
@reject             if (i < 0 || stack.isEmpty() || stack.peek() != open.charAt(i)) return false;
@pop             stack.pop();
        }
    }
@end     return stack.isEmpty();
}`,
`bool validBrackets(const string& s) {
    string stack, open = "([{", close = ")]}";
    for (char ch : s) {
        if (open.find(ch) != string::npos) {
@push             stack.push_back(ch);
        } else {
            auto i = close.find(ch);
@reject             if (i == string::npos || stack.empty() || stack.back() != open[i]) return false;
@pop             stack.pop_back();
        }
    }
@end     return stack.empty();
}`,
`function validBrackets(s) {
  const stack = [], pairs = {')':'(', ']':'[', '}':'{'};
  for (const ch of s) {
    if ('([{'.includes(ch)) {
@push       stack.push(ch);
    } else {
@reject       if (!stack.length || stack.at(-1) !== pairs[ch]) return false;
@pop       stack.pop();
    }
  }
@end   return stack.length === 0;
}`],
factorial: [
`def factorial(n):
    if n <= 1:
@base         return 1
@call     return n * factorial(n - 1)
@end answer = factorial(5)`,
`static long factorial(int n) {
@base     if (n <= 1) return 1;
@call     return n * factorial(n - 1);
}
@end static long answer = factorial(5);`,
`long long factorial(int n) {
@base     if (n <= 1) return 1;
@call     return n * factorial(n - 1);
}
@end auto answer = factorial(5);`,
`function factorial(n) {
@base   if (n <= 1) return 1;
@call   return n * factorial(n - 1);
}
@end const answer = factorial(5);`],
subsets: [
`def subsets(a):
    result, path = [], []
    def visit(i):
        if i == len(a):
@save             result.append(path.copy())
            return
        path.append(a[i])
@include         visit(i + 1)
        path.pop()
@exclude         visit(i + 1)
    visit(0)
@end     return result`,
`static List<List<Integer>> subsets(int[] a) {
    List<List<Integer>> result = new ArrayList<>();
    visit(a, 0, new ArrayList<>(), result);
@end     return result;
}
static void visit(int[] a, int i, List<Integer> path,
                  List<List<Integer>> result) {
    if (i == a.length) {
@save         result.add(new ArrayList<>(path));
        return;
    }
    path.add(a[i]);
@include     visit(a, i + 1, path, result);
    path.remove(path.size() - 1);
@exclude     visit(a, i + 1, path, result);
}`,
`vector<vector<int>> subsets(const vector<int>& a) {
    vector<vector<int>> result;
    vector<int> path;
    auto visit = [&](auto&& self, int i) -> void {
        if (i == int(a.size())) {
@save             result.push_back(path);
            return;
        }
        path.push_back(a[i]);
@include         self(self, i + 1);
        path.pop_back();
@exclude         self(self, i + 1);
    };
    visit(visit, 0);
@end     return result;
}`,
`function subsets(a) {
  const result = [], path = [];
  function visit(i) {
    if (i === a.length) {
@save       result.push([...path]);
      return;
    }
    path.push(a[i]);
@include     visit(i + 1);
    path.pop();
@exclude     visit(i + 1);
  }
  visit(0);
@end   return result;
}`],
activity: [
`def select_activities(intervals):
    result, cutoff = [], float("-inf")
    for start, finish in sorted(intervals, key=lambda p: p[1]):
@scan         if start < cutoff: continue
@keep         result.append((start, finish))
        cutoff = finish
@end     return result`,
`static List<int[]> selectActivities(int[][] intervals) {
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, Comparator.comparingInt(p -> p[1]));
    List<int[]> result = new ArrayList<>();
    long cutoff = Long.MIN_VALUE;
    for (int[] p : sorted) {
@scan         if (p[0] < cutoff) continue;
@keep         result.add(p);
        cutoff = p[1];
    }
@end     return result;
}`,
`vector<pair<int, int>> selectActivities(vector<pair<int, int>> a) {
    stable_sort(a.begin(), a.end(), [](auto x, auto y) {
        return x.second < y.second;
    });
    vector<pair<int, int>> result;
    long long cutoff = LLONG_MIN;
    for (auto [start, finish] : a) {
@scan         if (start < cutoff) continue;
@keep         result.emplace_back(start, finish);
        cutoff = finish;
    }
@end     return result;
}`,
`function selectActivities(intervals) {
  const result = [];
  let cutoff = -Infinity;
  for (const [start, finish] of intervals.toSorted((a,b) => a[1] - b[1])) {
@scan     if (start < cutoff) continue;
@keep     result.push([start, finish]);
    cutoff = finish;
  }
@end   return result;
}`]
};

function traversal(depth){
  return [
`${depth?'':'from collections import deque\n\n'}def ${depth?'dfs':'bfs'}(adj, start):
    pending = ${depth?'[start]':'deque([start])'}
    seen, order = set(), []
    while pending:
        node = pending.${depth?'pop':'popleft'}()
        if node in seen: continue
        seen.add(node)
@visit         order.append(node)
        for neighbor in ${depth?'reversed(adj[node])':'adj[node]'}:
            if neighbor not in seen: pending.append(neighbor)
@end     return order`,
`static List<String> ${depth?'dfs':'bfs'}(Map<String, List<String>> adj, String start) {
    Deque<String> pending = new ArrayDeque<>();
    Set<String> seen = new HashSet<>();
    List<String> order = new ArrayList<>();
    pending.add(start);
    while (!pending.isEmpty()) {
        String node = pending.${depth?'removeLast':'removeFirst'}();
        if (!seen.add(node)) continue;
@visit         order.add(node);
        List<String> neighbors = adj.get(node);
${depth?`        for (int i = neighbors.size() - 1; i >= 0; i--) {
            String next = neighbors.get(i);
            if (!seen.contains(next)) pending.add(next);
        }`:`        for (String next : neighbors)
            if (!seen.contains(next)) pending.add(next);`}
    }
@end     return order;
}`,
`vector<string> ${depth?'dfs':'bfs'}(const map<string, vector<string>>& adj, string start) {
    deque<string> pending{start};
    unordered_set<string> seen;
    vector<string> order;
    while (!pending.empty()) {
        auto node = pending.${depth?'back':'front'}();
        pending.${depth?'pop_back':'pop_front'}();
        if (!seen.insert(node).second) continue;
@visit         order.push_back(node);
        const auto& neighbors = adj.at(node);
${depth?`        for (auto it = neighbors.rbegin(); it != neighbors.rend(); ++it)
            if (!seen.count(*it)) pending.push_back(*it);`:`        for (const auto& next : neighbors)
            if (!seen.count(next)) pending.push_back(next);`}
    }
@end     return order;
}`,
`function ${depth?'dfs':'bfs'}(adj, start) {
  const pending = [start], seen = new Set(), order = [];
${depth?'  while (pending.length) {':'  for (let head = 0; head < pending.length; head++) {'}
    const node = ${depth?'pending.pop()':'pending[head]'};
    if (seen.has(node)) continue;
    seen.add(node);
@visit     order.push(node);
    for (const next of ${depth?'adj[node].toReversed()':'adj[node]'})
      if (!seen.has(next)) pending.push(next);
  }
@end   return order;
}`];
}
listings.bfs=traversal(false);
listings.dfs=traversal(true);

const languages=['Python','Java','C++','JavaScript'];
export function source(id, language){
  const raw=listings[id][languages.indexOf(language)];
  return raw.split('\n').map(line=>{
    const tagged=line.match(/^@(\w+) (.*)$/);
    return tagged?[tagged[1],tagged[2]]:[null,line];
  });
}
