require('dotenv').config();
const mongoose = require('mongoose');
const CodingQuestion = require('../models/CodingQuestion');

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('MONGO_URI not set in .env');
  process.exit(1);
}

const questions = [
  {
    title: 'Two Sum',
    slug: 'two-sum',
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: 'easy',
    tags: ['array', 'hash-table'],
    category: 'arrays',
    companies: ['Google', 'Amazon', 'Microsoft', 'Apple', 'Meta'],
    starterCode: {
      // The judge reads stdin and compares stdout: token 1 is the array (e.g.
      // "[2,7,11,15]"), token 2 is the target. Output the indices compactly,
      // e.g. "[0,1]".
      python: 'import sys\n\ndef solve(args):\n    """Solve: Two Sum. args = the two whitespace-separated input tokens: the array string (e.g. "[2,7,11,15]") then the target. Return the answer string, e.g. "[0,1]"."""\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    // args = the input tokens: args[0] is the array string, args[1] the target.\n    // Return the answer string, e.g. "[0,1]".\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    // args = the input tokens: args[0] is the array string, args[1] the target.\n    // Return the answer string, e.g. "[0,1]".\n    // Write your solution here\n}\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        // args = the input tokens: args[0] is the array string, args[1] the target.\n        // Return the answer string, e.g. "[0,1]".\n        // Write your solution here\n        return "";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strings"\n)\n\n// args = the input tokens: args[0] is the array string, args[1] the target.\n// Return the answer string, e.g. "[0,1]".\nfunc solve(args []string) string {\n\t// Write your solution here\n\treturn ""\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\n// args = the input tokens: args[0] is the array string, args[1] the target.\n// Return the answer string, e.g. "[0,1]".\nstring solve(const vector<string>& args) {\n    // Write your solution here\n    return "";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\n// args = the input tokens: args[0] is the array string, args[1] the target.\n// Return the answer string, e.g. "[0,1]".\nfn solve(args: Vec<String>) -> String {\n    // Write your solution here\n    String::new()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    solution: {
      python: 'import sys, ast\n\ndef solve(args):\n    nums = ast.literal_eval(args[0]) if args else []\n    target = int(args[1]) if len(args) > 1 else 0\n    seen = {}\n    for i, num in enumerate(nums):\n        if target - num in seen:\n            return "[" + ",".join(map(str, (seen[target - num], i))) + "]"\n        seen[num] = i\n    return "[]"\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    const nums = JSON.parse(args[0]);\n    const target = parseInt(args[1], 10);\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        if (map.has(target - nums[i])) return "[" + map.get(target - nums[i]) + "," + i + "]";\n        map.set(nums[i], i);\n    }\n    return "[]";\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    const nums = JSON.parse(args[0]) as number[];\n    const target = parseInt(args[1], 10);\n    const map = new Map<number, number>();\n    for (let i = 0; i < nums.length; i++) {\n        if (map.has(target - nums[i])) return `[${map.get(target - nums[i])},${i}]`;\n        map.set(nums[i], i);\n    }\n    return "[]";\n}\n\nconst input: string = require("fs").readFileSync(0, "utf8");\nconsole.log(solve(input.trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        String body = args[0].replaceAll("[\\\\[\\\\]]", "");\n        int[] nums = new int[0];\n        if (!body.trim().isEmpty()) {\n            String[] parts = body.split(",");\n            nums = new int[parts.length];\n            for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i].trim());\n        }\n        int target = Integer.parseInt(args[1]);\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            if (map.containsKey(target - nums[i])) return "[" + map.get(target - nums[i]) + "," + i + "]";\n            map.put(nums[i], i);\n        }\n        return "[]";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n\t"strconv"\n\t"strings"\n)\n\nfunc solve(args []string) string {\n\tinner := strings.Trim(args[0], "[]")\n\ttarget, _ := strconv.Atoi(args[1])\n\tseen := map[int]int{}\n\tfor i, p := range strings.Split(inner, ",") {\n\t\tif strings.TrimSpace(p) == "" {\n\t\t\tbreak\n\t\t}\n\t\tnum, _ := strconv.Atoi(strings.TrimSpace(p))\n\t\tif j, ok := seen[target-num]; ok {\n\t\t\treturn fmt.Sprintf("[%d,%d]", j, i)\n\t\t}\n\t\tseen[num] = i\n\t}\n\treturn "[]"\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(strings.Fields(sc.Text())) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nstring solve(const vector<string>& args) {\n    string body = args[0].substr(1, args[0].size() - 2);\n    stringstream pb(body);\n    string tok;\n    vector<long long> nums;\n    while (getline(pb, tok, \',\')) {\n        tok.erase(remove(tok.begin(), tok.end(), \' \'), tok.end());\n        if (!tok.empty()) nums.push_back(stoll(tok));\n    }\n    long long target = stoll(args[1]);\n    unordered_map<long long, int> seen;\n    for (int i = 0; i < (int)nums.size(); ++i) {\n        auto it = seen.find(target - nums[i]);\n        if (it != seen.end()) return "[" + to_string(it->second) + "," + to_string(i) + "]";\n        seen[nums[i]] = i;\n    }\n    return "[]";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\nuse std::collections::HashMap;\n\nfn solve(args: Vec<String>) -> String {\n    let body: String = args[0].chars().filter(|c| !c.is_whitespace()).collect();\n    let body = body.trim_start_matches(\'[\').trim_end_matches(\']\');\n    let nums: Vec<i64> = body.split(\',\').filter(|s| !s.is_empty()).map(|s| s.parse().unwrap()).collect();\n    let target: i64 = args[1].parse().unwrap();\n    let mut seen: HashMap<i64, i64> = HashMap::new();\n    for (i, &n) in nums.iter().enumerate() {\n        if let Some(&j) = seen.get(&(target - n)) {\n            return format!("[{},{}]", j, i);\n        }\n        seen.insert(n, i as i64);\n    }\n    "[]".to_string()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    io::stdout().write_all(format!("{}\\n", solve(args)).as_bytes()).unwrap();\n}',
    },
    testCases: [
      { input: '[2,7,11,15]\n9', output: '[0,1]', isHidden: false, points: 1, description: 'Example 1' },
      { input: '[3,2,4]\n6', output: '[1,2]', isHidden: false, points: 1, description: 'Example 2' },
      { input: '[3,3]\n6', output: '[0,1]', isHidden: false, points: 1, description: 'Example 3' },
      { input: '[1,2,3,4,5]\n9', output: '[3,4]', isHidden: true, points: 1, description: 'Hidden test 1' },
      { input: '[-1,-2,-3,-4,-5]\n-8', output: '[2,4]', isHidden: true, points: 1, description: 'Hidden test 2' },
    ],
    constraints: '2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.',
    timeLimit: 5000,
    memoryLimit: 256,
    explanation: 'Use a hash map to store each number and its index. For each number, check if its complement (target - num) exists in the map. This gives O(n) time and O(n) space complexity.',
    isPublished: true,
    isActive: true,
  },
  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: 'easy',
    tags: ['string', 'stack'],
    category: 'strings',
    companies: ['Google', 'Amazon', 'Microsoft', 'Bloomberg'],
    starterCode: {
      // The judge reads stdin and compares stdout: the input is the bracket
      // string itself; print "true" or "false" (lowercase, exactly).
      python: 'import sys\n\ndef solve(args):\n    """Solve: Valid Parentheses. args = the input tokens; args[0] is the bracket string. Return the exact output string: "true" or "false"."""\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    // args[0] is the bracket string; return the exact string "true" or "false".\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    // args[0] is the bracket string; return the exact string "true" or "false".\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        // args[0] is the bracket string; return the exact string "true" or "false".\n        // Write your solution here\n        return "";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strings"\n)\n\n// args[0] is the bracket string; return the exact string "true" or "false".\nfunc solve(args []string) string {\n\t// Write your solution here\n\treturn ""\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\n// args[0] is the bracket string; return the exact string "true" or "false".\nstring solve(const vector<string>& args) {\n    // Write your solution here\n    return "";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\n// args[0] is the bracket string; return the exact string "true" or "false".\nfn solve(args: Vec<String>) -> String {\n    // Write your solution here\n    String::new()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    solution: {
      python: 'import sys\n\ndef solve(args):\n    s = args[0] if args else ""\n    stack = []\n    mapping = {")": "(", "}": "{", "]": "["}\n    for char in s:\n        if char in mapping:\n            if not stack or stack.pop() != mapping[char]:\n                return "false"\n        else:\n            stack.append(char)\n    return "true" if not stack else "false"\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    const s = args[0] || "";\n    const stack = [];\n    const map = { ")": "(", "}": "{", "]": "[" };\n    for (const char of s) {\n        if (map[char]) {\n            if (stack.pop() !== map[char]) return "false";\n        } else {\n            stack.push(char);\n        }\n    }\n    return stack.length === 0 ? "true" : "false";\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    const s = args[0] || "";\n    const stack: string[] = [];\n    const map: Record<string, string> = { ")": "(", "}": "{", "]": "[" };\n    for (const char of s) {\n        if (map[char]) {\n            if (stack.pop() !== map[char]) return "false";\n        } else {\n            stack.push(char);\n        }\n    }\n    return stack.length === 0 ? "true" : "false";\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        String s = args.length > 0 ? args[0] : "";\n        Deque<Character> stack = new ArrayDeque<>();\n        Map<Character, Character> map = Map.of(\')\', \'(\', \'}\', \'{\', \']\', \'[\');\n        for (char c : s.toCharArray()) {\n            if (map.containsKey(c)) {\n                if (stack.isEmpty() || stack.pop() != map.get(c)) return "false";\n            } else {\n                stack.push(c);\n            }\n        }\n        return stack.isEmpty() ? "true" : "false";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strings"\n)\n\nfunc solve(args []string) string {\n\ts := ""\n\tif len(args) > 0 {\n\t\ts = args[0]\n\t}\n\tstack := []rune{}\n\tpairs := map[rune]rune{\')\': \'(\', \'}\': \'{\', \']\': \'[\'}\n\tfor _, c := range s {\n\t\tif open, ok := pairs[c]; ok {\n\t\t\tif len(stack) == 0 || stack[len(stack)-1] != open {\n\t\t\t\treturn "false"\n\t\t\t}\n\t\t\tstack = stack[:len(stack)-1]\n\t\t} else {\n\t\t\tstack = append(stack, c)\n\t\t}\n\t}\n\tif len(stack) == 0 {\n\t\treturn "true"\n\t}\n\treturn "false"\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nstring solve(const vector<string>& args) {\n    string s = args.empty() ? "" : args[0];\n    stack<char> st;\n    unordered_map<char, char> map = {{\')\', \'(\'}, {\'}\', \'{\'}, {\']\', \'[\'}};\n    for (char c : s) {\n        if (map.count(c)) {\n            if (st.empty() || st.top() != map[c]) return "false";\n            st.pop();\n        } else {\n            st.push(c);\n        }\n    }\n    return st.empty() ? "true" : "false";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\nfn solve(args: Vec<String>) -> String {\n    let s = args.get(0).cloned().unwrap_or_default();\n    let mut stack = Vec::new();\n    let pairs = [(")", "("), ("}", "{"), ("]", "[")];\n    for c in s.chars() {\n        if let Some(&(close, open)) = pairs.iter().find(|&&(close, _)| close == c) {\n            if stack.pop() != Some(open) {\n                return "false".to_string();\n            }\n        } else {\n            stack.push(c);\n        }\n    }\n    if stack.is_empty() { "true".to_string() } else { "false".to_string() }\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    testCases: [
      { input: '()', output: 'true', isHidden: false, points: 1, description: 'Simple valid' },
      { input: '()[]{}', output: 'true', isHidden: false, points: 1, description: 'Multiple types' },
      { input: '(]', output: 'false', isHidden: false, points: 1, description: 'Mismatched' },
      { input: '([)]', output: 'false', isHidden: true, points: 1, description: 'Wrong order' },
      { input: '{[]}', output: 'true', isHidden: true, points: 1, description: 'Nested' },
    ],
    constraints: '1 <= s.length <= 10^4\ns consists of parentheses only \'()[]{}\'.',
    timeLimit: 5000,
    memoryLimit: 256,
    explanation: 'Use a stack to track opening brackets. When encountering a closing bracket, check if it matches the top of the stack. O(n) time, O(n) space.',
    isPublished: true,
    isActive: true,
  },
  {
    title: 'Merge Two Sorted Lists',
    slug: 'merge-two-sorted-lists',
    description: `You are given two sorted integer arrays list1 and list2, representing sorted linked lists.

Merge them into one sorted array, as splicing together the nodes of two sorted lists would.

Read both arrays from stdin (e.g. "[1,2,4]" then "[1,3,4]") and print the merged sorted array (e.g. "[1,1,2,3,4,4]").`,
    difficulty: 'easy',
    tags: ['linked-list', 'recursion'],
    category: 'linked-lists',
    companies: ['Amazon', 'Microsoft', 'Apple', 'Google'],
    starterCode: {
      // The judge reads stdin and compares stdout: line 1 is list1's array,
      // line 2 is list2's array. Print the merged sorted array compactly.
      python: 'import sys\n\ndef solve(args):\n    """Solve: Merge Two Sorted Lists. args = the two whitespace-separated input tokens: two array strings (e.g. "[1,2,4]" and "[1,3,4]"). Return the merged array string, e.g. "[1,1,2,3,4,4]"."""\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    // args[0], args[1] are the two arrays (e.g. "[1,2,4]" and "[1,3,4]").\n    // Return the merged array string, e.g. "[1,1,2,3,4,4]".\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    // args[0], args[1] are the two arrays (e.g. "[1,2,4]" and "[1,3,4]").\n    // Return the merged array string, e.g. "[1,1,2,3,4,4]".\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        // args[0], args[1] are the two arrays (e.g. "[1,2,4]" and "[1,3,4]").\n        // Return the merged array string, e.g. "[1,1,2,3,4,4]".\n        // Write your solution here\n        return "";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strings"\n)\n\n// args[0], args[1] are the two arrays (e.g. "[1,2,4]" and "[1,3,4]").\n// Return the merged array string, e.g. "[1,1,2,3,4,4]".\nfunc solve(args []string) string {\n\t// Write your solution here\n\treturn ""\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\n// args[0], args[1] are the two arrays (e.g. "[1,2,4]" and "[1,3,4]").\n// Return the merged array string, e.g. "[1,1,2,3,4,4]".\nstring solve(const vector<string>& args) {\n    // Write your solution here\n    return "";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\n// args[0], args[1] are the two arrays (e.g. "[1,2,4]" and "[1,3,4]").\n// Return the merged array string, e.g. "[1,1,2,3,4,4]".\nfn solve(args: Vec<String>) -> String {\n    // Write your solution here\n    String::new()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    solution: {
      python: 'import sys, ast\n\ndef solve(args):\n    a = ast.literal_eval(args[0]) if len(args) > 0 else []\n    b = ast.literal_eval(args[1]) if len(args) > 1 else []\n    i = j = 0\n    merged = []\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            merged.append(a[i])\n            i += 1\n        else:\n            merged.append(b[j])\n            j += 1\n    merged.extend(a[i:])\n    merged.extend(b[j:])\n    return "[" + ",".join(map(str, merged)) + "]"\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    const a = JSON.parse(args[0] || "[]");\n    const b = JSON.parse(args[1] || "[]");\n    const merged = [];\n    let i = 0, j = 0;\n    while (i < a.length && j < b.length) {\n        merged.push(a[i] <= b[j] ? a[i++] : b[j++]);\n    }\n    while (i < a.length) merged.push(a[i++]);\n    while (j < b.length) merged.push(b[j++]);\n    return "[" + merged.join(",") + "]";\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    const a = JSON.parse(args[0] || "[]") as number[];\n    const b = JSON.parse(args[1] || "[]") as number[];\n    const merged: number[] = [];\n    let i = 0, j = 0;\n    while (i < a.length && j < b.length) {\n        merged.push(a[i] <= b[j] ? a[i++] : b[j++]);\n    }\n    while (i < a.length) merged.push(a[i++]);\n    while (j < b.length) merged.push(b[j++]);\n    return `[${merged.join(",")}]`;\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        int[] a = parse(args.length > 0 ? args[0] : "[]");\n        int[] b = parse(args.length > 1 ? args[1] : "[]");\n        int[] merged = new int[a.length + b.length];\n        int i = 0, j = 0, k = 0;\n        while (i < a.length && j < b.length) merged[k++] = (a[i] <= b[j]) ? a[i++] : b[j++];\n        while (i < a.length) merged[k++] = a[i++];\n        while (j < b.length) merged[k++] = b[j++];\n        StringBuilder sb = new StringBuilder("[");\n        for (int m = 0; m < merged.length; m++) { if (m > 0) sb.append(","); sb.append(merged[m]); }\n        return sb.append("]").toString();\n    }\n\n    private static int[] parse(String s) {\n        String body = s.replaceAll("[\\\\[\\\\]]", "").trim();\n        if (body.isEmpty()) return new int[0];\n        String[] parts = body.split(",");\n        int[] arr = new int[parts.length];\n        for (int i = 0; i < parts.length; i++) arr[i] = Integer.parseInt(parts[i].trim());\n        return arr;\n    }\n\n    public static void main(String[] a) {\n        final Scanner sc = new Scanner(System.in);\n        java.util.List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n\t"strconv"\n\t"strings"\n)\n\nfunc atoiCompact(s string) []int {\n\tinner := strings.Trim(s, "[]")\n\tvar out []int\n\tif inner == "" {\n\t\treturn out\n\t}\n\tfor _, p := range strings.Split(inner, ",") {\n\t\tn, _ := strconv.Atoi(strings.TrimSpace(p))\n\t\tout = append(out, n)\n\t}\n\treturn out\n}\n\nfunc solve(args []string) string {\n\ta := []int{}\n\tb := []int{}\n\tif len(args) > 0 {\n\t\ta = atoiCompact(args[0])\n\t}\n\tif len(args) > 1 {\n\t\tb = atoiCompact(args[1])\n\t}\n\tmerged := []int{}\n\ti, j := 0, 0\n\tfor i < len(a) && j < len(b) {\n\t\tif a[i] <= b[j] {\n\t\t\tmerged = append(merged, a[i])\n\t\t\ti++\n\t\t} else {\n\t\t\tmerged = append(merged, b[j])\n\t\t\tj++\n\t\t}\n\t}\n\tmerged = append(merged, a[i:]...)\n\tmerged = append(merged, b[j:]...)\n\tsb := strings.Builder{}\n\tsb.WriteString("[")\n\tfor k, v := range merged {\n\t\tif k > 0 {\n\t\t\tsb.WriteString(",")\n\t\t}\n\t\tsb.WriteString(strconv.Itoa(v))\n\t}\n\tsb.WriteString("]")\n\treturn sb.String()\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nstatic vector<long long> parseCompact(const string& s) {\n    vector<long long> out;\n    string body = s.substr(1, s.size() - 2);\n    if (body.empty()) return out;\n    stringstream bs(body);\n    string tok;\n    while (getline(bs, tok, \',\')) {\n        tok.erase(remove(tok.begin(), tok.end(), \' \'), tok.end());\n        if (!tok.empty()) out.push_back(stoll(tok));\n    }\n    return out;\n}\n\nstring solve(const vector<string>& args) {\n    vector<long long> a = args.size() > 0 ? parseCompact(args[0]) : vector<long long>{};\n    vector<long long> b = args.size() > 1 ? parseCompact(args[1]) : vector<long long>{};\n    vector<long long> merged;\n    size_t i = 0, j = 0;\n    while (i < a.size() && j < b.size()) {\n        if (a[i] <= b[j]) merged.push_back(a[i++]);\n        else merged.push_back(b[j++]);\n    }\n    while (i < a.size()) merged.push_back(a[i++]);\n    while (j < b.size()) merged.push_back(b[j++]);\n    string out = "[";\n    for (size_t k = 0; k < merged.size(); ++k) {\n        if (k) out += ",";\n        out += to_string(merged[k]);\n    }\n    return out + "]";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\nfn parse_compact(s: &str) -> Vec<i64> {\n    let body = s.trim_start_matches(\'[\').trim_end_matches(\']\');\n    body.split(\',\')\n        .map(|t| t.trim())\n        .filter(|t| !t.is_empty())\n        .map(|t| t.parse().unwrap())\n        .collect()\n}\n\nfn solve(args: Vec<String>) -> String {\n    let a = args.get(0).map(|s| parse_compact(s)).unwrap_or_default();\n    let b = args.get(1).map(|s| parse_compact(s)).unwrap_or_default();\n    let mut merged: Vec<i64> = Vec::new();\n    let (mut i, mut j) = (0usize, 0usize);\n    while i < a.len() && j < b.len() {\n        if a[i] <= b[j] { merged.push(a[i]); i += 1; } else { merged.push(b[j]); j += 1; }\n    }\n    while i < a.len() { merged.push(a[i]); i += 1; }\n    while j < b.len() { merged.push(b[j]); j += 1; }\n    let mut out = String::from("[");\n    for (k, v) in merged.iter().enumerate() {\n        if k > 0 { out.push(\',\'); }\n        out.push_str(&v.to_string());\n    }\n    out.push(\']\');\n    out\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    testCases: [
      { input: '[1,2,4]\n[1,3,4]', output: '[1,1,2,3,4,4]', isHidden: false, points: 1, description: 'Example 1' },
      { input: '[]\n[]', output: '[]', isHidden: false, points: 1, description: 'Both empty' },
      { input: '[]\n[0]', output: '[0]', isHidden: false, points: 1, description: 'One empty' },
      { input: '[1,2,3]\n[4,5,6]', output: '[1,2,3,4,5,6]', isHidden: true, points: 1, description: 'Non-overlapping' },
      { input: '[1,1,1]\n[1,1,1]', output: '[1,1,1,1,1,1]', isHidden: true, points: 1, description: 'All same values' },
    ],
    constraints: 'The number of nodes in both lists is in the range [0, 50].\n-100 <= Node.val <= 100\nBoth list1 and list2 are sorted in non-decreasing order.',
    timeLimit: 5000,
    memoryLimit: 256,
    explanation: 'Use a dummy head and iterate through both lists, always attaching the smaller node. O(n+m) time, O(1) space (excluding output).',
    isPublished: true,
    isActive: true,
  },
  {
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    description: `Given an integer array nums, find the subarray with the largest sum, and return its sum.

A subarray is a contiguous non-empty sequence of elements within an array.`,
    difficulty: 'medium',
    tags: ['array', 'dynamic-programming', 'divide-and-conquer'],
    category: 'dynamic-programming',
    companies: ['Google', 'Amazon', 'Microsoft', 'LinkedIn', 'Apple'],
    starterCode: {
      // The judge reads stdin and compares stdout: one token, the array
      // string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]"). Print the max subarray sum.
      python: 'import sys\n\ndef solve(args):\n    """Solve: Maximum Subarray. args = the input tokens; args[0] is the array string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]"). Return the max subarray sum as a string."""\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    // args[0] is the array string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]").\n    // Return the max subarray sum as a string.\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    // args[0] is the array string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]").\n    // Return the max subarray sum as a string.\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        // args[0] is the array string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]").\n        // Return the max subarray sum as a string.\n        // Write your solution here\n        return "";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strings"\n)\n\n// args[0] is the array string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]").\n// Return the max subarray sum as a string.\nfunc solve(args []string) string {\n\t// Write your solution here\n\treturn ""\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\n// args[0] is the array string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]").\n// Return the max subarray sum as a string.\nstring solve(const vector<string>& args) {\n    // Write your solution here\n    return "";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\n// args[0] is the array string (e.g. "[-2,1,-3,4,-1,2,1,-5,4]").\n// Return the max subarray sum as a string.\nfn solve(args: Vec<String>) -> String {\n    // Write your solution here\n    String::new()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    solution: {
      python: 'import sys, ast\n\ndef solve(args):\n    nums = ast.literal_eval(args[0]) if args else []\n    best = cur = nums[0]\n    for num in nums[1:]:\n        cur = max(num, cur + num)\n        best = max(best, cur)\n    return str(best)\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    const nums = JSON.parse(args[0]);\n    let best = nums[0], cur = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        cur = Math.max(nums[i], cur + nums[i]);\n        best = Math.max(best, cur);\n    }\n    return String(best);\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    const nums = JSON.parse(args[0]) as number[];\n    let best = nums[0], cur = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        cur = Math.max(nums[i], cur + nums[i]);\n        best = Math.max(best, cur);\n    }\n    return String(best);\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        String body = args[0].replaceAll("[\\\\[\\\\]]", "").trim();\n        long best = 0, cur = 0;\n        boolean first = true;\n        if (!body.isEmpty()) {\n            for (String p : body.split(",")) {\n                long n = Long.parseLong(p.trim());\n                if (first) { best = n; cur = n; first = false; }\n                else { cur = Math.max(n, cur + n); best = Math.max(best, cur); }\n            }\n        }\n        return String.valueOf(best);\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strconv"\n\t"strings"\n)\n\nfunc solve(args []string) string {\n\tinner := strings.Trim(args[0], "[]")\n\tbest, cur, first := 0, 0, true\n\tfor _, p := range strings.Split(inner, ",") {\n\t\tif strings.TrimSpace(p) == "" {\n\t\t\tbreak\n\t\t}\n\t\tn, _ := strconv.Atoi(strings.TrimSpace(p))\n\t\tif first {\n\t\t\tbest, cur, first = n, n, false\n\t\t} else {\n\t\t\tif cur+n > n {\n\t\t\t\tcur += n\n\t\t\t} else {\n\t\t\t\tcur = n\n\t\t\t}\n\t\t\tif cur > best {\n\t\t\t\tbest = cur\n\t\t\t}\n\t\t}\n\t}\n\treturn strconv.Itoa(best)\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nstring solve(const vector<string>& args) {\n    string body = args[0].substr(1, args[0].size() - 2);\n    stringstream bs(body);\n    string tok;\n    long long best = 0, cur = 0;\n    bool first = true;\n    while (getline(bs, tok, \',\')) {\n        tok.erase(remove(tok.begin(), tok.end(), \' \'), tok.end());\n        if (tok.empty()) continue;\n        long long n = stoll(tok);\n        if (first) { best = n; cur = n; first = false; }\n        else { cur = max(n, cur + n); best = max(best, cur); }\n    }\n    return to_string(best);\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\nfn solve(args: Vec<String>) -> String {\n    let body: String = args[0].chars().filter(|c| !c.is_whitespace()).collect();\n    let body = body.trim_start_matches(\'[\').trim_end_matches(\']\');\n    let mut it = body.split(\',\')\n        .filter(|t| !t.is_empty())\n        .map(|t| t.parse::<i64>().unwrap());\n    let mut best = it.next().unwrap_or(0);\n    let mut cur = best;\n    for n in it {\n        cur = n.max(cur + n);\n        best = best.max(cur);\n    }\n    best.to_string()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6', isHidden: false, points: 1, description: 'Example 1' },
      { input: '[1]', output: '1', isHidden: false, points: 1, description: 'Single element' },
      { input: '[5,4,-1,7,8]', output: '23', isHidden: false, points: 1, description: 'All positive' },
      { input: '[-1,-2,-3,-4]', output: '-1', isHidden: true, points: 1, description: 'All negative' },
      { input: '[1,2,3,4,5]', output: '15', isHidden: true, points: 1, description: 'All positive increasing' },
    ],
    constraints: '1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4',
    timeLimit: 5000,
    memoryLimit: 256,
    explanation: "Kadane's algorithm: keep track of max sum ending at current position. Either extend previous subarray or start new. O(n) time, O(1) space.",
    isPublished: true,
    isActive: true,
  },
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    description: `You are climbing a staircase. It takes n steps to reach the top.

Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    difficulty: 'easy',
    tags: ['dynamic-programming', 'math'],
    category: 'dynamic-programming',
    companies: ['Google', 'Amazon', 'Microsoft', 'Apple', 'Adobe'],
    starterCode: {
      // The judge reads stdin and compares stdout: one token, the integer n.
      // Print the number of distinct ways to climb.
      python: 'import sys\n\ndef solve(args):\n    """Solve: Climbing Stairs. args = the input tokens; args[0] is n. Return the answer as a string."""\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    // args[0] is n; return the answer as a string.\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    // args[0] is n; return the answer as a string.\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        // args[0] is n; return the answer as a string.\n        // Write your solution here\n        return "";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strings"\n)\n\n// args[0] is n; return the answer as a string.\nfunc solve(args []string) string {\n\t// Write your solution here\n\treturn ""\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\n// args[0] is n; return the answer as a string.\nstring solve(const vector<string>& args) {\n    // Write your solution here\n    return "";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\n// args[0] is n; return the answer as a string.\nfn solve(args: Vec<String>) -> String {\n    // Write your solution here\n    String::new()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    solution: {
      python: 'import sys\n\ndef solve(args):\n    n = int(args[0])\n    a, b = 1, 1\n    for _ in range(n - 1):\n        a, b = b, a + b\n    return str(b)\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    const n = parseInt(args[0], 10);\n    let a = 1, b = 1;\n    for (let i = 0; i < n - 1; i++) { const t = a + b; a = b; b = t; }\n    return String(b);\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    const n = parseInt(args[0], 10);\n    let a = 1, b = 1;\n    for (let i = 0; i < n - 1; i++) { const t = a + b; a = b; b = t; }\n    return String(b);\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        int n = Integer.parseInt(args[0]);\n        long a = 1, b = 1;\n        for (int i = 1; i < n; i++) { long t = a + b; a = b; b = t; }\n        return String.valueOf(b);\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strconv"\n\t"strings"\n)\n\nfunc solve(args []string) string {\n\tn, _ := strconv.Atoi(args[0])\n\ta, b := 1, 1\n\tfor i := 1; i < n; i++ {\n\t\ta, b = b, a+b\n\t}\n\treturn strconv.Itoa(b)\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nstring solve(const vector<string>& args) {\n    int n = stoi(args[0]);\n    long long a = 1, b = 1;\n    for (int i = 1; i < n; ++i) { long long t = a + b; a = b; b = t; }\n    return to_string(b);\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\nfn solve(args: Vec<String>) -> String {\n    let n: i64 = args[0].parse().unwrap();\n    let (mut a, mut b) = (1i64, 1i64);\n    for _ in 1..n { let t = a + b; a = b; b = t; }\n    b.to_string()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    testCases: [
      { input: '2', output: '2', isHidden: false, points: 1, description: 'n=2' },
      { input: '3', output: '3', isHidden: false, points: 1, description: 'n=3' },
      { input: '1', output: '1', isHidden: false, points: 1, description: 'n=1' },
      { input: '5', output: '8', isHidden: true, points: 1, description: 'n=5' },
      { input: '10', output: '89', isHidden: true, points: 1, description: 'n=10' },
    ],
    constraints: '1 <= n <= 45',
    timeLimit: 5000,
    memoryLimit: 256,
    explanation: 'This is the Fibonacci sequence. ways(n) = ways(n-1) + ways(n-2). Use iterative DP with O(1) space. O(n) time.',
    isPublished: true,
    isActive: true,
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating-characters',
    description: `Given a string s, find the length of the longest substring without repeating characters.`,
    difficulty: 'medium',
    tags: ['string', 'sliding-window', 'hash-table'],
    category: 'strings',
    companies: ['Google', 'Amazon', 'Microsoft', 'Facebook', 'Bloomberg'],
    starterCode: {
      // The judge reads stdin and compares stdout: one token, the string s.
      // Print the length of the longest substring without repeats. An empty
      // input means s = "" and the answer is 0.
      python: 'import sys\n\ndef solve(args):\n    """Solve: Longest Substring Without Repeating Characters. args = stdin tokens; args[0] is the string s (may be absent when s is empty). Return the length as a string."""\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    print(solve(sys.stdin.read().split()))',
      javascript: 'function solve(args) {\n    // args[0] is the string s (may be absent when s is empty).\n    // Return the length as a string.\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      typescript: 'function solve(args: string[]): string {\n    // args[0] is the string s (may be absent when s is empty).\n    // Return the length as a string.\n    // Write your solution here\n}\n\nconsole.log(solve(require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).filter(Boolean)));',
      java: 'import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        // args[0] is the string s (may be absent when s is empty).\n        // Return the length as a string.\n        // Write your solution here\n        return "";\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}',
      go: 'package main\n\nimport (\n\t"bufio"\n\t"os"\n\t"strings"\n)\n\n// args[0] is the string s (may be absent when s is empty).\n// Return the length as a string.\nfunc solve(args []string) string {\n\t// Write your solution here\n\treturn ""\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + "\\n")\n}',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\n// args[0] is the string s (may be absent when s is empty).\n// Return the length as a string.\nstring solve(const vector<string>& args) {\n    // Write your solution here\n    return "";\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << "\\n";\n    return 0;\n}',
      rust: 'use std::io::{self, Read, Write};\n\n// args[0] is the string s (may be absent when s is empty).\n// Return the length as a string.\nfn solve(args: Vec<String>) -> String {\n    // Write your solution here\n    String::new()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + "\\n").as_bytes()).unwrap();\n}',
    },
    solution: {
      // Reference solution in the stdin/stdout model the judge grades.
      python: "import sys\n\ndef solve(args):\n    s = args[0] if args else \"\"\n    last = {}\n    left = 0\n    best = 0\n    for right, ch in enumerate(s):\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = right\n        best = max(best, right - left + 1)\n    return str(best)\n\nif __name__ == \"__main__\":\n    print(solve(sys.stdin.read().split()))",
      javascript: "function solve(args) {\n    const s = args[0] || \"\";\n    const last = new Map();\n    let left = 0, best = 0;\n    for (let right = 0; right < s.length; right++) {\n        const ch = s[right];\n        if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;\n        last.set(ch, right);\n        best = Math.max(best, right - left + 1);\n    }\n    return String(best);\n}\n\nconsole.log(solve(require(\"fs\").readFileSync(0, \"utf8\").trim().split(/\\s+/).filter(Boolean)));",
      typescript: "function solve(args: string[]): string {\n    const s = args[0] || \"\";\n    const last = new Map<string, number>();\n    let left = 0, best = 0;\n    for (let right = 0; right < s.length; right++) {\n        const ch = s[right];\n        if (last.has(ch) && last.get(ch)! >= left) left = last.get(ch)! + 1;\n        last.set(ch, right);\n        best = Math.max(best, right - left + 1);\n    }\n    return String(best);\n}\n\nconsole.log(solve(require(\"fs\").readFileSync(0, \"utf8\").trim().split(/\\s+/).filter(Boolean)));",
      java: "import java.util.*;\n\npublic class Main {\n    static String solve(String[] args) {\n        String s = args.length > 0 ? args[0] : \"\";\n        Map<Character, Integer> last = new HashMap<>();\n        int left = 0, best = 0;\n        for (int right = 0; right < s.length(); right++) {\n            char c = s.charAt(right);\n            Integer idx = last.get(c);\n            if (idx != null && idx >= left) left = idx + 1;\n            last.put(c, right);\n            best = Math.max(best, right - left + 1);\n        }\n        return String.valueOf(best);\n    }\n\n    public static void main(String[] a) {\n        Scanner sc = new Scanner(System.in);\n        List<String> toks = new ArrayList<>();\n        while (sc.hasNext()) toks.add(sc.next());\n        System.out.println(solve(toks.toArray(new String[0])));\n    }\n}",
      go: "package main\n\nimport (\n\t\"bufio\"\n\t\"os\"\n\t\"strconv\"\n\t\"strings\"\n)\n\nfunc solve(args []string) string {\n\ts := \"\"\n\tif len(args) > 0 {\n\t\ts = args[0]\n\t}\n\tlast := map[rune]int{}\n\tleft, best := 0, 0\n\tfor right, ch := range s {\n\t\tif idx, ok := last[ch]; ok && idx >= left {\n\t\t\tleft = idx + 1\n\t\t}\n\t\tlast[ch] = right\n\t\tif right-left+1 > best {\n\t\t\tbest = right - left + 1\n\t\t}\n\t}\n\treturn strconv.Itoa(best)\n}\n\nfunc main() {\n\tsc := bufio.NewScanner(os.Stdin)\n\tsc.Buffer(make([]byte, 1024*1024), 1024*1024)\n\tsc.Scan()\n\targs := strings.Fields(sc.Text())\n\tw := bufio.NewWriter(os.Stdout)\n\tdefer w.Flush()\n\tw.WriteString(solve(args) + \"\\n\")\n}",
      cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nstring solve(const vector<string>& args) {\n    string s = args.empty() ? \"\" : args[0];\n    unordered_map<char, int> last;\n    int left = 0, best = 0;\n    for (int right = 0; right < (int)s.size(); ++right) {\n        char c = s[right];\n        auto it = last.find(c);\n        if (it != last.end() && it->second >= left) left = it->second + 1;\n        last[c] = right;\n        best = max(best, right - left + 1);\n    }\n    return to_string(best);\n}\n\nint main() {\n    vector<string> toks;\n    string w;\n    while (cin >> w) toks.push_back(w);\n    cout << solve(toks) << \"\\n\";\n    return 0;\n}",
      rust: "use std::io::{self, Read, Write};\nuse std::collections::HashMap;\n\nfn solve(args: Vec<String>) -> String {\n    let s = args.get(0).cloned().unwrap_or_default();\n    let mut last: HashMap<char, usize> = HashMap::new();\n    let mut left = 0usize;\n    let mut best = 0usize;\n    for (right, ch) in s.chars().enumerate() {\n        if let Some(&idx) = last.get(&ch) {\n            if idx >= left { left = idx + 1; }\n        }\n        last.insert(ch, right);\n        best = best.max(right - left + 1);\n    }\n    best.to_string()\n}\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let args: Vec<String> = input.split_whitespace().map(|s| s.to_string()).collect();\n    let out = solve(args);\n    io::stdout().write_all((out + \"\\n\").as_bytes()).unwrap()\n}",
    },
    testCases: [
      { input: 'abcabcbb', output: '3', isHidden: false, points: 1, description: 'Example 1' },
      { input: 'bbbbb', output: '1', isHidden: false, points: 1, description: 'All same' },
      { input: 'pwwkew', output: '3', isHidden: false, points: 1, description: 'Example 2' },
      { input: '', output: '0', isHidden: true, points: 1, description: 'Empty string' },
      { input: 'abcdef', output: '6', isHidden: true, points: 1, description: 'All unique' },
    ],
    constraints: '0 <= s.length <= 5 * 10^4\ns consists of English letters, digits, symbols and spaces.',
    timeLimit: 5000,
    memoryLimit: 256,
    explanation: 'Sliding window with hash map tracking last seen index of each character. When duplicate found, move left pointer past it. O(n) time, O(min(m,n)) space.',
    isPublished: true,
    isActive: true,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    /**
     * This used to be an unconditional deleteMany({}) with no flag and no
     * prompt — running a script called "seed" against a populated database
     * destroyed every admin-authored and bulk-imported question, and nothing
     * in its name warned you.
     *
     * Destroying data is now something you have to ask for.
     */
    const reset = process.argv.includes('--reset');
    if (reset) {
      const existing = await CodingQuestion.countDocuments();
      console.log(`--reset: deleting all ${existing} existing coding questions`);
      await CodingQuestion.deleteMany({});
    } else {
      const existing = await CodingQuestion.countDocuments();
      if (existing > 0) {
        console.log(
          `${existing} coding questions already exist. Upserting by slug; `
          + 'nothing will be deleted. Pass --reset to wipe the bank first.'
        );
      }
    }

    // Upsert by slug so a re-run is idempotent rather than duplicating.
    let inserted = 0;
    let updated = 0;
    for (const q of questions) {
      // eslint-disable-next-line no-await-in-loop
      const r = await CodingQuestion.updateOne({ slug: q.slug }, { $set: q }, { upsert: true });
      if (r.upsertedCount) inserted += 1;
      else if (r.matchedCount) updated += 1;
    }
    console.log(`Seeded coding questions — ${inserted} inserted, ${updated} updated`);

    for (const q of questions) {
      console.log(`  - ${q.title} (${q.difficulty}) [${q.category}]`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();