# API Testing Examples

This file contains sample code snippets for testing the CodeMentor API.

---

## Test Code Samples

### JavaScript - Good Code
```javascript
function calculateFactorial(n) {
  if (n < 0) {
    throw new Error('Factorial is not defined for negative numbers');
  }
  
  if (n === 0 || n === 1) {
    return 1;
  }
  
  return n * calculateFactorial(n - 1);
}

// Test cases
try {
  console.log(calculateFactorial(5)); // 120
  console.log(calculateFactorial(0)); // 1
} catch (error) {
  console.error('Error:', error.message);
}
```

### JavaScript - Bad Code (for testing penalties)
```javascript
// Poor code example - should score low
function calc(x) {
  var password = "hardcoded123";
  var apikey = "sk-1234567890";
  
  for (var i = 0; i < x; i++) {
    for (var j = 0; j < x; j++) {
      for (var k = 0; k < x; k++) {
        console.log(i, j, k);
        console.log("Processing...");
        console.log("Still processing...");
        eval("console.log('Using eval')");
      }
    }
  }
  
  document.getElementById('output').innerHTML = x;
  return x;
}
```

### Python - Good Code
```python
def binary_search(arr, target):
    """
    Performs binary search on a sorted array.
    Time Complexity: O(log n)
    Space Complexity: O(1)
    """
    left, right = 0, len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1

# Test
try:
    result = binary_search([1, 3, 5, 7, 9], 5)
    print(f"Found at index: {result}")
except Exception as e:
    print(f"Error: {e}")
```

### Python - Bad Code
```python
def process_data(x):
    password = "admin123"
    api_key = "secret_key_here"
    
    for i in range(x):
        for j in range(x):
            print(i)
            print(j)
            print("Processing")
            
    # Dangerous operations
    eval("print('Using eval')")
    exec("x = 5")
    
    import pickle
    data = pickle.loads(some_data)
    
    return x
```

### C++ - Good Code
```cpp
#include <iostream>
#include <vector>
#include <stdexcept>

/**
 * Finds the maximum element in a vector
 * Time Complexity: O(n)
 * Space Complexity: O(1)
 */
int findMax(const std::vector<int>& arr) {
    if (arr.empty()) {
        throw std::invalid_argument("Array cannot be empty");
    }
    
    int maxVal = arr[0];
    for (size_t i = 1; i < arr.size(); ++i) {
        if (arr[i] > maxVal) {
            maxVal = arr[i];
        }
    }
    
    return maxVal;
}

int main() {
    try {
        std::vector<int> numbers = {3, 7, 2, 9, 1};
        int max = findMax(numbers);
        std::cout << "Maximum value: " << max << std::endl;
    } catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << std::endl;
    }
    
    return 0;
}
```

---

## cURL Test Commands

### 1. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@codementor.com",
    "password": "secure123",
    "name": "Test Developer"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@codementor.com",
    "password": "secure123"
  }'
```

Save the token from the response!

### 3. Submit Code (Good JavaScript)
```bash
curl -X POST http://localhost:5000/api/submissions/evaluate \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "function fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}",
    "language": "javascript",
    "interviewMode": false
  }'
```

### 4. Submit Code (Interview Mode)
```bash
curl -X POST http://localhost:5000/api/submissions/evaluate \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "function quickSort(arr) {\n  if (arr.length <= 1) return arr;\n  const pivot = arr[Math.floor(arr.length / 2)];\n  const left = arr.filter(x => x < pivot);\n  const middle = arr.filter(x => x === pivot);\n  const right = arr.filter(x => x > pivot);\n  return [...quickSort(left), ...middle, ...quickSort(right)];\n}",
    "language": "javascript",
    "interviewMode": true
  }'
```

### 5. Get Dashboard Stats
```bash
curl -X GET http://localhost:5000/api/submissions/stats/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 6. Get Submission History
```bash
curl -X GET "http://localhost:5000/api/submissions/history?limit=5&skip=0" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Postman Collection

Import this JSON into Postman:

```json
{
  "info": {
    "name": "CodeMentor API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:5000"
    },
    {
      "key": "token",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@test.com\",\n  \"password\": \"test123\",\n  \"name\": \"Test User\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/api/auth/register"
          }
        },
        {
          "name": "Login",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const response = pm.response.json();",
                  "if (response.data && response.data.token) {",
                  "    pm.collectionVariables.set('token', response.data.token);",
                  "}"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@test.com\",\n  \"password\": \"test123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/api/auth/login"
          }
        }
      ]
    },
    {
      "name": "Submissions",
      "item": [
        {
          "name": "Evaluate Code",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"code\": \"function sum(a, b) { return a + b; }\",\n  \"language\": \"javascript\",\n  \"interviewMode\": false\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/api/submissions/evaluate"
          }
        },
        {
          "name": "Get Dashboard",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/api/submissions/stats/dashboard"
          }
        },
        {
          "name": "Get History",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/api/submissions/history?limit=10&skip=0",
              "host": ["{{base_url}}"],
              "path": ["api", "submissions", "history"],
              "query": [
                {
                  "key": "limit",
                  "value": "10"
                },
                {
                  "key": "skip",
                  "value": "0"
                }
              ]
            }
          }
        }
      ]
    }
  ]
}
```

---

## Expected Responses

### Good Code Response
```json
{
  "success": true,
  "data": {
    "devScore": {
      "overall": 85,
      "breakdown": {
        "codeQuality": 27,
        "timeComplexity": 18,
        "security": 20,
        "readability": 19,
        "staticPenalty": 10
      }
    },
    "staticAnalysis": {
      "nestedLoops": 0,
      "consoleLogs": 0,
      "securityRisks": [],
      "complexityScore": 100
    }
  }
}
```

### Bad Code Response
```json
{
  "success": true,
  "data": {
    "devScore": {
      "overall": 42,
      "breakdown": {
        "codeQuality": 15,
        "timeComplexity": 8,
        "security": 6,
        "readability": 10,
        "staticPenalty": 3
      }
    },
    "staticAnalysis": {
      "nestedLoops": 3,
      "consoleLogs": 6,
      "securityRisks": [
        "Hardcoded credentials detected",
        "Dangerous eval() usage detected",
        "Potential XSS vulnerability (innerHTML)"
      ],
      "complexityScore": 30
    }
  }
}
```
