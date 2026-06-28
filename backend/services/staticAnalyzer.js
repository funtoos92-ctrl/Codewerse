/**
 * Static Analysis Engine
 * Analyzes code structure without execution
 * This is the NON-AI layer that shows engineering depth
 */

class StaticAnalyzer {
  
  /**
   * Analyze JavaScript code
   */
  analyzeJavaScript(code) {
    const results = {
      nestedLoops: this.countNestedLoops(code),
      consoleLogs: this.countConsoleLogs(code),
      longFunctions: this.countLongFunctions(code),
      securityRisks: this.detectSecurityRisks(code),
      poorVariableNames: this.countPoorVariableNames(code),
      missingErrorHandling: this.checkErrorHandling(code),
      complexityScore: 0
    };
    
    // Calculate complexity score (0-100, lower is worse)
    results.complexityScore = this.calculateComplexityScore(results);
    
    return results;
  }

  /**
   * Analyze Python code
   */
  analyzePython(code) {
    const results = {
      nestedLoops: this.countNestedLoops(code, 'python'),
      consoleLogs: this.countPrintStatements(code),
      longFunctions: this.countLongFunctions(code, 'python'),
      securityRisks: this.detectPythonSecurityRisks(code),
      poorVariableNames: this.countPoorVariableNames(code),
      missingErrorHandling: this.checkPythonErrorHandling(code),
      complexityScore: 0
    };
    
    results.complexityScore = this.calculateComplexityScore(results);
    return results;
  }

  /**
   * Analyze C++ code
   */
  analyzeCpp(code) {
    const results = {
      nestedLoops: this.countNestedLoops(code, 'cpp'),
      consoleLogs: this.countCppOutput(code),
      longFunctions: this.countLongFunctions(code, 'cpp'),
      securityRisks: this.detectCppSecurityRisks(code),
      poorVariableNames: this.countPoorVariableNames(code),
      missingErrorHandling: this.checkCppErrorHandling(code),
      complexityScore: 0
    };
    
    results.complexityScore = this.calculateComplexityScore(results);
    return results;
  }

  /**
   * Count nested loops (2+ levels deep)
   */
  countNestedLoops(code, language = 'javascript') {
    let nestedCount = 0;
    const lines = code.split('\n');
    let loopDepth = 0;
    let maxDepth = 0;
    
    const loopPatterns = {
      javascript: /\b(for|while|do)\s*\(/,
      python: /^\s*(for|while)\s+/,
      cpp: /\b(for|while|do)\s*\(/
    };
    
    const pattern = loopPatterns[language] || loopPatterns.javascript;
    
    lines.forEach(line => {
      if (pattern.test(line)) {
        loopDepth++;
        maxDepth = Math.max(maxDepth, loopDepth);
        if (loopDepth >= 2) nestedCount++;
      }
      
      // Simple bracket tracking for scope exit
      const openBraces = (line.match(/{/g) || []).length;
      const closeBraces = (line.match(/}/g) || []).length;
      loopDepth = Math.max(0, loopDepth - (closeBraces - openBraces));
    });
    
    return nestedCount;
  }

  /**
   * Count console.log statements
   */
  countConsoleLogs(code) {
    const consolePattern = /console\.(log|warn|error|info|debug)\(/g;
    const matches = code.match(consolePattern);
    return matches ? matches.length : 0;
  }

  /**
   * Count print statements in Python
   */
  countPrintStatements(code) {
    const printPattern = /\bprint\s*\(/g;
    const matches = code.match(printPattern);
    return matches ? matches.length : 0;
  }

  /**
   * Count cout/printf in C++
   */
  countCppOutput(code) {
    const coutPattern = /\b(cout|printf)\s*[(<]/g;
    const matches = code.match(coutPattern);
    return matches ? matches.length : 0;
  }

  /**
   * Count functions longer than 50 lines
   */
  countLongFunctions(code, language = 'javascript') {
    let longFunctionCount = 0;
    
    const functionPatterns = {
      javascript: /function\s+\w+\s*\([^)]*\)\s*{|const\s+\w+\s*=\s*\([^)]*\)\s*=>\s*{|^\s*\w+\s*\([^)]*\)\s*{/gm,
      python: /def\s+\w+\s*\([^)]*\):/gm,
      cpp: /\w+\s+\w+\s*\([^)]*\)\s*{/gm
    };
    
    const pattern = functionPatterns[language] || functionPatterns.javascript;
    const functions = code.split(pattern);
    
    functions.forEach(func => {
      const lines = func.split('\n').filter(line => line.trim().length > 0);
      if (lines.length > 50) longFunctionCount++;
    });
    
    return longFunctionCount;
  }

  /**
   * Detect security risks in JavaScript
   */
  detectSecurityRisks(code) {
    const risks = [];
    
    // Hardcoded credentials
    if (/password\s*=\s*['"][^'"]+['"]|api[_-]?key\s*=\s*['"][^'"]+['"]/i.test(code)) {
      risks.push('Hardcoded credentials detected');
    }
    
    // eval() usage
    if (/\beval\s*\(/.test(code)) {
      risks.push('Dangerous eval() usage detected');
    }
    
    // innerHTML usage
    if (/\.innerHTML\s*=/.test(code)) {
      risks.push('Potential XSS vulnerability (innerHTML)');
    }
    
    // Unsafe regex
    if (/RegExp\s*\(.*\+.*\)/.test(code)) {
      risks.push('Potential ReDoS vulnerability');
    }
    
    // SQL injection risk
    if (/query\s*\(\s*['"].*\+|execute\s*\(\s*['"].*\+/.test(code)) {
      risks.push('Potential SQL injection vulnerability');
    }
    
    return risks;
  }

  /**
   * Detect security risks in Python
   */
  detectPythonSecurityRisks(code) {
    const risks = [];
    
    if (/password\s*=\s*['"][^'"]+['"]|api[_-]?key\s*=\s*['"][^'"]+['"]/i.test(code)) {
      risks.push('Hardcoded credentials detected');
    }
    
    if (/\beval\s*\(|\bexec\s*\(/.test(code)) {
      risks.push('Dangerous eval()/exec() usage');
    }
    
    if (/pickle\.loads?\s*\(/.test(code)) {
      risks.push('Unsafe pickle deserialization');
    }
    
    if (/os\.system\s*\(/.test(code)) {
      risks.push('Potentially unsafe os.system() usage');
    }
    
    return risks;
  }

  /**
   * Detect security risks in C++
   */
  detectCppSecurityRisks(code) {
    const risks = [];
    
    if (/password\s*=\s*"[^"]+"|api[_-]?key\s*=\s*"[^"]+"/i.test(code)) {
      risks.push('Hardcoded credentials detected');
    }
    
    if (/\bstrcpy\s*\(|\bstrcat\s*\(/.test(code)) {
      risks.push('Unsafe string functions (strcpy/strcat)');
    }
    
    if (/\bgets\s*\(/.test(code)) {
      risks.push('Dangerous gets() usage (buffer overflow risk)');
    }
    
    if (/\bsystem\s*\(/.test(code)) {
      risks.push('Potentially unsafe system() call');
    }
    
    return risks;
  }

  /**
   * Count poor variable names (single letters, abbreviations)
   */
  countPoorVariableNames(code) {
    // Match variable declarations
    const varPattern = /\b(?:var|let|const|int|float|double|string|auto)\s+([a-zA-Z_]\w*)/g;
    let poorCount = 0;
    let match;
    
    while ((match = varPattern.exec(code)) !== null) {
      const varName = match[1];
      // Single letter (except i, j, k in loops) or very short abbreviations
      if (varName.length === 1 || (varName.length === 2 && !/^(id|ok|no)$/.test(varName))) {
        poorCount++;
      }
      // All lowercase with no separation (e.g., userdata instead of userData)
      if (varName.length > 8 && varName === varName.toLowerCase() && !varName.includes('_')) {
        poorCount++;
      }
    }
    
    return poorCount;
  }

  /**
   * Check for missing error handling
   */
  checkErrorHandling(code) {
    // JavaScript: Check for try-catch, .catch(), async/await without try
    const hasTryCatch = /\btry\s*{/.test(code);
    const hasCatchMethod = /\.catch\s*\(/.test(code);
    const hasAsyncAwait = /\basync\s+/.test(code) || /\bawait\s+/.test(code);
    
    // If async/await is used but no try-catch, that's a problem
    if (hasAsyncAwait && !hasTryCatch && !hasCatchMethod) {
      return true; // Missing error handling
    }
    
    // If code has network calls or file operations without error handling
    const hasRiskyOperations = /fetch\s*\(|axios\.|fs\.|readFile|writeFile/.test(code);
    if (hasRiskyOperations && !hasTryCatch && !hasCatchMethod) {
      return true;
    }
    
    return false;
  }

  /**
   * Check Python error handling
   */
  checkPythonErrorHandling(code) {
    const hasTryExcept = /\btry\s*:/.test(code);
    const hasRiskyOps = /open\s*\(|requests\.|json\.loads|int\s*\(|float\s*\(/.test(code);
    
    return hasRiskyOps && !hasTryExcept;
  }

  /**
   * Check C++ error handling
   */
  checkCppErrorHandling(code) {
    const hasTryCatch = /\btry\s*{/.test(code);
    const hasRiskyOps = /new\s+|fopen|malloc|cin\s*>>|getline/.test(code);
    
    return hasRiskyOps && !hasTryCatch;
  }

  /**
   * Calculate overall complexity score (0-100)
   * Lower scores indicate more penalties
   */
  calculateComplexityScore(analysis) {
    let score = 100;
    
    // Penalties
    score -= analysis.nestedLoops * 10; // -10 per nested loop
    score -= Math.min(analysis.consoleLogs * 3, 15); // -3 per log, max -15
    score -= analysis.longFunctions * 15; // -15 per long function
    score -= analysis.securityRisks.length * 20; // -20 per security risk
    score -= analysis.poorVariableNames * 2; // -2 per poor name
    score -= analysis.missingErrorHandling ? 10 : 0; // -10 if no error handling
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Main entry point
   */
  analyze(code, language) {
    switch (language.toLowerCase()) {
      case 'javascript':
      case 'js':
        return this.analyzeJavaScript(code);
      case 'python':
      case 'py':
        return this.analyzePython(code);
      case 'cpp':
      case 'c++':
        return this.analyzeCpp(code);
      default:
        return this.analyzeJavaScript(code);
    }
  }
}

export default new StaticAnalyzer();
