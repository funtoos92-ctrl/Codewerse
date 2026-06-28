import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Challenge from '../models/Challenge.js';
import Badge from '../models/Badge.js';

dotenv.config();

const challenges = [
  {
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Arrays',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    starterCode: {
      javascript: 'function twoSum(nums, target) {\n  // Your code here\n}',
      python: 'def twoSum(nums, target):\n    # Your code here\n    pass',
      cpp: 'vector<int> twoSum(vector<int>& nums, int target) {\n  // Your code here\n}'
    },
    hints: [{ order: 1, content: 'A really brute force way would be to search for all possible pairs of numbers but that would be too slow. Again, it\'s best to try out brute force solutions for just for completeness. It is from these brute force solutions that you can come up with optimizations.' }, { order: 2, content: 'So, if we fix one of the numbers, say x, we have to scan the entire array to find the next number y which is value - x where value is the input parameter. Can we change our array keeping how that lookups are done to optimize this further?' }]
  },
  {
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    category: 'Strings',
    description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.',
    examples: [{ input: 's = "A man, a plan, a canal: Panama"', output: 'true', explanation: '"amanaplanacanalpanama" is a palindrome.' }],
    constraints: ['1 <= s.length <= 2 * 10^5', 's consists only of printable ASCII characters.'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    starterCode: {
      javascript: 'function isPalindrome(s) {\n  // Your code here\n}',
      python: 'def isPalindrome(s):\n    # Your code here\n    pass',
      cpp: 'bool isPalindrome(string s) {\n  // Your code here\n}'
    },
    hints: [{ order: 1, content: 'Use two pointers, one from the start and one from the end.' }]
  },
  // Add a few more to meet "minimum 15" easily, let's add some quickly.
  { title: 'Reverse String', difficulty: 'Easy', category: 'Strings', description: 'Write a function that reverses a string.', examples: [{input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]', explanation: ''}], constraints: ['1 <= s.length <= 10^5'], timeComplexity: 'O(N)', spaceComplexity: 'O(1)', starterCode: { javascript: 'function reverseString(s) {}', python: 'def reverseString(s): pass', cpp: 'void reverseString(vector<char>& s) {}' }, hints: [{order:1, content: 'Two pointers again'}] },
  { title: 'Binary Search', difficulty: 'Easy', category: 'Searching', description: 'Given a sorted array of integers nums and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.', examples: [{input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4', explanation: ''}], constraints: ['1 <= nums.length <= 10^4'], timeComplexity: 'O(log N)', spaceComplexity: 'O(1)', starterCode: { javascript: 'function search(nums, target) {}', python: 'def search(nums, target): pass', cpp: 'int search(vector<int>& nums, int target) {}' }, hints: [{order: 1, content: 'Find the middle element.'}] },
  { title: 'Merge Intervals', difficulty: 'Medium', category: 'Sorting', description: 'Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals.', examples: [{input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: ''}], constraints: ['1 <= intervals.length <= 10^4'], timeComplexity: 'O(N log N)', spaceComplexity: 'O(N)', starterCode: { javascript: 'function merge(intervals) {}', python: 'def merge(intervals): pass', cpp: 'vector<vector<int>> merge(vector<vector<int>>& intervals) {}' }, hints: [{order: 1, content: 'Sort the intervals by start time.'}] },
  { title: 'Number of Islands', difficulty: 'Medium', category: 'Graphs', description: 'Given an m x n 2D binary grid grid which represents a map of 1s (land) and 0s (water), return the number of islands.', examples: [{input: 'grid = [["1","1","0"],["0","1","0"],["0","0","0"]]', output: '1', explanation: ''}], constraints: ['1 <= m, n <= 300'], timeComplexity: 'O(M*N)', spaceComplexity: 'O(M*N)', starterCode: { javascript: 'function numIslands(grid) {}', python: 'def numIslands(grid): pass', cpp: 'int numIslands(vector<vector<char>>& grid) {}' }, hints: [{order: 1, content: 'Use DFS or BFS to traverse the land.'}] },
  { title: 'Climbing Stairs', difficulty: 'Easy', category: 'DP', description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?', examples: [{input: 'n = 2', output: '2', explanation: '1+1 or 2'}], constraints: ['1 <= n <= 45'], timeComplexity: 'O(N)', spaceComplexity: 'O(1)', starterCode: { javascript: 'function climbStairs(n) {}', python: 'def climbStairs(n): pass', cpp: 'int climbStairs(int n) {}' }, hints: [{order: 1, content: 'Fibonacci sequence'}] },
  { title: 'Maximum Subarray', difficulty: 'Medium', category: 'DP', description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.', examples: [{input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: '[4,-1,2,1]'}], constraints: ['1 <= nums.length <= 10^5'], timeComplexity: 'O(N)', spaceComplexity: 'O(1)', starterCode: { javascript: 'function maxSubArray(nums) {}', python: 'def maxSubArray(nums): pass', cpp: 'int maxSubArray(vector<int>& nums) {}' }, hints: [{order: 1, content: 'Kadane algorithm'}] },
  { title: 'Invert Binary Tree', difficulty: 'Easy', category: 'Trees', description: 'Given the root of a binary tree, invert the tree, and return its root.', examples: [{input: 'root = [4,2,7,1,3,6,9]', output: '[4,7,2,9,6,3,1]', explanation: ''}], constraints: ['The number of nodes in the tree is in the range [0, 100]'], timeComplexity: 'O(N)', spaceComplexity: 'O(N)', starterCode: { javascript: 'function invertTree(root) {}', python: 'def invertTree(root): pass', cpp: 'TreeNode* invertTree(TreeNode* root) {}' }, hints: [{order: 1, content: 'Swap left and right children recursively.'}] },
  { title: 'Validate Binary Search Tree', difficulty: 'Medium', category: 'Trees', description: 'Given the root of a binary tree, determine if it is a valid binary search tree (BST).', examples: [{input: 'root = [2,1,3]', output: 'true', explanation: ''}], constraints: ['The number of nodes is in range [1, 10^4]'], timeComplexity: 'O(N)', spaceComplexity: 'O(N)', starterCode: { javascript: 'function isValidBST(root) {}', python: 'def isValidBST(root): pass', cpp: 'bool isValidBST(TreeNode* root) {}' }, hints: [{order: 1, content: 'Inorder traversal should be strictly increasing.'}] },
  { title: 'Merge Two Sorted Lists', difficulty: 'Easy', category: 'Sorting', description: 'You are given the heads of two sorted linked lists list1 and list2. Merge the two lists in a one sorted list.', examples: [{input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]', explanation: ''}], constraints: ['The number of nodes in both lists is in the range [0, 50]'], timeComplexity: 'O(N+M)', spaceComplexity: 'O(1)', starterCode: { javascript: 'function mergeTwoLists(list1, list2) {}', python: 'def mergeTwoLists(list1, list2): pass', cpp: 'ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {}' }, hints: [{order: 1, content: 'Use a dummy head.'}] },
  { title: 'Word Search', difficulty: 'Medium', category: 'Graphs', description: 'Given an m x n grid of characters board and a string word, return true if word exists in the grid.', examples: [{input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', output: 'true', explanation: ''}], constraints: ['1 <= m, n <= 6'], timeComplexity: 'O(N * 3^L)', spaceComplexity: 'O(L)', starterCode: { javascript: 'function exist(board, word) {}', python: 'def exist(board, word): pass', cpp: 'bool exist(vector<vector<char>>& board, string word) {}' }, hints: [{order: 1, content: 'Backtracking'}] },
  { title: 'Generate Parentheses', difficulty: 'Medium', category: 'Recursion', description: 'Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.', examples: [{input: 'n = 3', output: '["((()))","(()())","(())()","()(())","()()()"]', explanation: ''}], constraints: ['1 <= n <= 8'], timeComplexity: 'O(4^N / sqrt(N))', spaceComplexity: 'O(N)', starterCode: { javascript: 'function generateParenthesis(n) {}', python: 'def generateParenthesis(n): pass', cpp: 'vector<string> generateParenthesis(int n) {}' }, hints: [{order: 1, content: 'Keep track of open and close brackets.'}] },
  { title: 'Subsets', difficulty: 'Medium', category: 'Recursion', description: 'Given an integer array nums of unique elements, return all possible subsets (the power set).', examples: [{input: 'nums = [1,2,3]', output: '[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]', explanation: ''}], constraints: ['1 <= nums.length <= 10'], timeComplexity: 'O(N * 2^N)', spaceComplexity: 'O(N)', starterCode: { javascript: 'function subsets(nums) {}', python: 'def subsets(nums): pass', cpp: 'vector<vector<int>> subsets(vector<int>& nums) {}' }, hints: [{order: 1, content: 'Include or exclude each element.'}] },
  { title: 'Edit Distance', difficulty: 'Hard', category: 'DP', description: 'Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2.', examples: [{input: 'word1 = "horse", word2 = "ros"', output: '3', explanation: ''}], constraints: ['0 <= word1.length, word2.length <= 500'], timeComplexity: 'O(N*M)', spaceComplexity: 'O(N*M)', starterCode: { javascript: 'function minDistance(word1, word2) {}', python: 'def minDistance(word1, word2): pass', cpp: 'int minDistance(string word1, string word2) {}' }, hints: [{order: 1, content: '2D DP array.'}] }
];

const badges = [
  { name: 'First Blood', description: 'Complete your first daily challenge', icon: '🎯', type: 'volume', criteria: { metric: 'submissions', condition: '>=', value: 1 } },
  { name: '7-Day Streak', description: 'Maintain a 7-day challenge streak', icon: '🔥', type: 'improvement', criteria: { metric: 'streak', condition: '>=', value: 7 } },
  { name: '30-Day Streak', description: 'Maintain a 30-day challenge streak', icon: '🔥', type: 'improvement', criteria: { metric: 'streak', condition: '>=', value: 30 } },
  { name: '100-Day Streak', description: 'Maintain a 100-day challenge streak', icon: '🔥', type: 'improvement', criteria: { metric: 'streak', condition: '>=', value: 100 } },
  { name: 'JavaScript Ninja', description: 'Submit 10 fast JavaScript solutions', icon: '🥷', type: 'language', criteria: { metric: 'js_submissions', condition: '>=', value: 10 } },
  { name: 'Security Expert', description: 'Get 80+ security score 5 times', icon: '🛡️', type: 'skill', criteria: { metric: 'security', condition: '>=', value: 80, count: 5 } },
  { name: 'Performance Guru', description: 'Get 90+ performance score 3 times', icon: '⚡', type: 'skill', criteria: { metric: 'performance', condition: '>=', value: 90, count: 3 } },
  { name: 'Code Warrior', description: 'Make 100 total submissions', icon: '⚔️', type: 'volume', criteria: { metric: 'total', condition: '>=', value: 100 } },
  { name: 'Rising Star', description: 'Increase score by 20 points in a week', icon: '⭐', type: 'improvement', criteria: { metric: 'improvement', condition: '>=', value: 20 } },
  { name: 'Comeback Kid', description: 'Return after a broken streak and complete a challenge', icon: '🔄', type: 'improvement', criteria: { metric: 'comeback', condition: '==', value: 1 } }
];

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/codementor';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    await Challenge.deleteMany({});
    console.log('Deleted existing challenges');
    await Challenge.insertMany(challenges);
    console.log(`Inserted ${challenges.length} challenges`);

    await Badge.deleteMany({});
    console.log('Deleted existing badges');
    await Badge.insertMany(badges);
    console.log(`Inserted ${badges.length} badges`);

    console.log('Database seeded perfectly!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding DB:', error);
    process.exit(1);
  }
}

seed();
