/* ==========================================================================
   sentence2query Logic Script
   Features: AI SQL Mock Compiler, Typewriter Effect, Spotlight tracking,
             Query History & Stars cache, Metrics Counter, Walkthrough Player.
   Author: ABHIJITH BR
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // --------------------------------------------------------------------------
  // 1. Mouse Spotlight tracking & Reactive Lights
  // --------------------------------------------------------------------------
  const mouseGlow = document.getElementById('mouse-glow');
  document.addEventListener('mousemove', (e) => {
    const x = e.clientX;
    const y = e.clientY;
    
    // Set custom properties for spotlight
    if (mouseGlow) {
      mouseGlow.style.setProperty('--mouse-x', `${x}px`);
      mouseGlow.style.setProperty('--mouse-y', `${y}px`);
    }
  });

  // --------------------------------------------------------------------------
  // 2. Navigation Scroll Handling & Mobile Menu Toggle
  // --------------------------------------------------------------------------
  const mainNav = document.getElementById('main-nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainNav.classList.add('scrolled');
    } else {
      mainNav.classList.remove('scrolled');
    }
  });

  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
  
  if (mobileMenuToggle && mobileMenuDrawer) {
    mobileMenuToggle.addEventListener('click', () => {
      mobileMenuDrawer.classList.toggle('active');
      const icon = mobileMenuToggle.querySelector('i');
      if (mobileMenuDrawer.classList.contains('active')) {
        icon.setAttribute('data-lucide', 'x');
      } else {
        icon.setAttribute('data-lucide', 'menu');
      }
      lucide.createIcons();
    });
  }

  window.closeMobileMenu = () => {
    if (mobileMenuDrawer) {
      mobileMenuDrawer.classList.remove('active');
      const icon = mobileMenuToggle.querySelector('i');
      icon.setAttribute('data-lucide', 'menu');
      lucide.createIcons();
    }
  };

  // Close mobile menu on clicking any link
  const mobileLinks = document.querySelectorAll('.mobile-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      window.closeMobileMenu();
    });
  });

  // --------------------------------------------------------------------------
  // 3. Page Reveal Transitions (Scroll-triggered fade-ins)
  // --------------------------------------------------------------------------
  const revealItems = document.querySelectorAll('.reveal-item');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Trigger only once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealItems.forEach(item => {
    revealObserver.observe(item);
  });

  // --------------------------------------------------------------------------
  // 4. SQL Syntax Highlighter
  // --------------------------------------------------------------------------
  function highlightSQL(sql) {
    // SQL Keywords
    const keywords = [
      'SELECT', 'FROM', 'JOIN', 'ON', 'WHERE', 'AND', 'OR', 'GROUP BY', 
      'ORDER BY', 'LIMIT', 'AS', 'DESC', 'ASC', 'LEFT', 'RIGHT', 'INNER', 
      'OUTER', 'HAVING', 'UNION', 'ALL', 'INSERT', 'INTO', 'VALUES', 
      'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'INDEX', 'DROP', 
      'INTERVAL', 'CURRENT_DATE', 'IN', 'NOT', 'NULL', 'LIKE', 'BETWEEN'
    ];
    
    // SQL Functions
    const functions = ['SUM', 'AVG', 'COUNT', 'MIN', 'MAX', 'COALESCE', 'CONCAT', 'ROUND', 'DATE_TRUNC', 'NOW'];
    
    // SQL Operators
    const operators = ['=', '!=', '<>', '<', '>', '<=', '>=', '\\+', '-', '\\*', '/', '%'];

    let highlighted = sql;

    // Comments (highlight first to avoid messing up inside comments)
    highlighted = highlighted.replace(/(--.*)/g, '<span class="sql-comment">$1</span>');

    // Strings (matches single quotes)
    highlighted = highlighted.replace(/('(?:''|[^'])*')/g, '<span class="sql-string">$1</span>');

    // Match Keywords (bound by word borders, avoid inside HTML tags)
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b(${keyword})\\b`, 'gi');
      // Replace only outside HTML spans
      highlighted = highlighted.replace(regex, (match) => {
        return `<span class="sql-keyword">${match.toUpperCase()}</span>`;
      });
    });

    // Match Functions
    functions.forEach(func => {
      const regex = new RegExp(`\\b(${func})\\(`, 'gi');
      highlighted = highlighted.replace(regex, (match) => {
        return `<span class="sql-function">${match.toUpperCase().slice(0, -1)}</span>(`;
      });
    });

    // Numbers
    highlighted = highlighted.replace(/\b(\d+)\b/g, '<span class="sql-number">$1</span>');

    return highlighted;
  }

  // --------------------------------------------------------------------------
  // 5. Hero Right: Interactive Mockup Typing Animation Loop
  // --------------------------------------------------------------------------
  const heroMockupData = [
    {
      prompt: "Find top 10 customers by revenue",
      sql: `SELECT customer_name,\n       SUM(revenue) AS total_revenue\nFROM customers\nGROUP BY customer_name\nORDER BY total_revenue DESC\nLIMIT 10;`
    },
    {
      prompt: "Show all customers who purchased products above $1000 in the last 30 days.",
      sql: `SELECT *\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.amount > 1000\n  AND o.order_date >= CURRENT_DATE - INTERVAL '30 days';`
    },
    {
      prompt: "Average salary of employees in each department with count",
      sql: `SELECT department_name,\n       AVG(salary) AS avg_salary,\n       COUNT(employee_id) AS total_employees\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nGROUP BY department_name;`
    }
  ];

  const typingPrompt = document.getElementById('typing-prompt');
  const typingSql = document.getElementById('typing-sql');
  const mockupStatus = document.getElementById('mockup-status');
  
  let currentHeroIdx = 0;

  function runHeroMockupLoop() {
    if (!typingPrompt || !typingSql || !mockupStatus) return;

    const data = heroMockupData[currentHeroIdx];
    typingPrompt.textContent = "";
    typingSql.innerHTML = "";
    mockupStatus.style.display = "none";

    // 1. Type prompt
    let promptCharIdx = 0;
    const typePromptInterval = setInterval(() => {
      typingPrompt.textContent += data.prompt[promptCharIdx];
      promptCharIdx++;
      if (promptCharIdx >= data.prompt.length) {
        clearInterval(typePromptInterval);
        
        // 2. Pause and show Thinking spinner
        setTimeout(() => {
          mockupStatus.style.display = "flex";
          
          // 3. Type output SQL
          setTimeout(() => {
            mockupStatus.style.display = "none";
            
            let sqlLines = data.sql.split('\n');
            let currentLineIdx = 0;
            let currentLineText = "";
            typingSql.innerHTML = "";

            function typeSqlLines() {
              if (currentLineIdx < sqlLines.length) {
                let line = sqlLines[currentLineIdx];
                let charIdx = 0;
                let lineElem = document.createElement('div');
                typingSql.appendChild(lineElem);
                
                const typeLineInterval = setInterval(() => {
                  lineElem.textContent += line[charIdx];
                  charIdx++;
                  if (charIdx >= line.length) {
                    clearInterval(typeLineInterval);
                    currentLineIdx++;
                    // Highlight whole block after each typed line to maintain beauty
                    typingSql.innerHTML = highlightSQL(typingSql.textContent);
                    typeSqlLines();
                  }
                }, 15);
              } else {
                // Done typing SQL, wait, then load next one
                setTimeout(() => {
                  currentHeroIdx = (currentHeroIdx + 1) % heroMockupData.length;
                  runHeroMockupLoop();
                }, 5000);
              }
            }
            typeSqlLines();
            
          }, 1000); // Thinking delay
        }, 500); // Delay before thinking
      }
    }, 40); // Typing speed
  }

  // Launch Hero Mockup Loop
  runHeroMockupLoop();

  // --------------------------------------------------------------------------
  // 6. SQL Compiler Engine (Local Mapping & Semantic Parser)
  // --------------------------------------------------------------------------
  const compilerDatabase = {
    "find top 10 customers by revenue": {
      sql: {
        "PostgreSQL": `SELECT customer_name,\n       SUM(revenue) AS total_revenue\nFROM customers\nGROUP BY customer_name\nORDER BY total_revenue DESC\nLIMIT 10;`,
        "MySQL": `SELECT customer_name,\n       SUM(revenue) AS total_revenue\nFROM customers\nGROUP BY customer_name\nORDER BY total_revenue DESC\nLIMIT 10;`,
        "SQLite": `SELECT customer_name,\n       SUM(revenue) AS total_revenue\nFROM customers\nGROUP BY customer_name\nORDER BY total_revenue DESC\nLIMIT 10;`,
        "SQL Server": `SELECT TOP 10 customer_name,\n       SUM(revenue) AS total_revenue\nFROM customers\nGROUP BY customer_name\nORDER BY total_revenue DESC;`,
        "Oracle": `SELECT * FROM (\n  SELECT customer_name,\n         SUM(revenue) AS total_revenue\n  FROM customers\n  GROUP BY customer_name\n  ORDER BY total_revenue DESC\n) WHERE ROWNUM <= 10;`
      },
      explanation: [
        "Selects the <strong>customer_name</strong> and sum of revenue column.",
        "Groups matching rows by the customer's name using <strong>GROUP BY</strong>.",
        "Sorts the result set by total revenue in descending order using <strong>ORDER BY DESC</strong>.",
        "Applies vendor dialect pagination rules to return only the <strong>top 10 rows</strong>."
      ],
      optimization: [
        "Create a composite index on <code>(customer_name, revenue)</code> to allow the query engine to calculate aggregations directly from index trees.",
        "Avoid using SUM() directly on non-indexed raw columns if the table contains over 10M+ records. Consider pre-aggregating in a materialized view."
      ]
    },
    "show all customers who purchased products above $1000 in the last 30 days.": {
      sql: {
        "PostgreSQL": `SELECT c.*\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.amount > 1000\n  AND o.order_date >= CURRENT_DATE - INTERVAL '30 days';`,
        "MySQL": `SELECT c.*\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.amount > 1000\n  AND o.order_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY);`,
        "SQLite": `SELECT c.*\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.amount > 1000\n  AND o.order_date >= date('now', '-30 days');`,
        "SQL Server": `SELECT c.*\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.amount > 1000\n  AND o.order_date >= DATEADD(day, -30, GETDATE());`,
        "Oracle": `SELECT c.*\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.amount > 1000\n  AND o.order_date >= SYSDATE - 30;`
      },
      explanation: [
        "Joins the <strong>customers (c)</strong> and <strong>orders (o)</strong> tables using the primary foreign relationship <code>customer_id</code>.",
        "Filters rows using <strong>WHERE</strong> to ensure order amounts exceed $1000.",
        "Implements a calendar window calculation to only select items dated in the <strong>last 30 days</strong>."
      ],
      optimization: [
        "Ensure foreign keys have active B-Tree indexing. Creating an index on <code>orders(customer_id)</code> is vital.",
        "Add an index on <code>orders(order_date)</code> to expedite date filter scanning during JOIN lookups."
      ]
    },
    "average salary of employees in each department with count": {
      sql: {
        "PostgreSQL": `SELECT department_name,\n       ROUND(AVG(salary), 2) AS avg_salary,\n       COUNT(employee_id) AS total_employees\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nGROUP BY department_name;`,
        "MySQL": `SELECT department_name,\n       ROUND(AVG(salary), 2) AS avg_salary,\n       COUNT(employee_id) AS total_employees\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nGROUP BY department_name;`,
        "SQLite": `SELECT department_name,\n       ROUND(AVG(salary), 2) AS avg_salary,\n       COUNT(employee_id) AS total_employees\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nGROUP BY department_name;`,
        "SQL Server": `SELECT department_name,\n       ROUND(AVG(salary), 2) AS avg_salary,\n       COUNT(employee_id) AS total_employees\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nGROUP BY department_name;`,
        "Oracle": `SELECT department_name,\n       ROUND(AVG(salary), 2) AS avg_salary,\n       COUNT(employee_id) AS total_employees\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nGROUP BY department_name;`
      },
      explanation: [
        "Joins the <strong>employees (e)</strong> table with <strong>departments (d)</strong> on the department link column.",
        "Computes the average salary using the <strong>AVG()</strong> aggregator function.",
        "Rounds the computed average to 2 decimal places.",
        "Computes the head count using the <strong>COUNT()</strong> aggregate function.",
        "Groups results by the department descriptive name."
      ],
      optimization: [
        "Create index structures on <code>employees(department_id)</code> to optimize joins.",
        "Include salary columns in coverage indices to speed up statistical aggregations."
      ]
    },
    "get list of orders that are pending and older than 5 days": {
      sql: {
        "PostgreSQL": `SELECT *\nFROM orders\nWHERE status = 'pending'\n  AND order_date <= CURRENT_DATE - INTERVAL '5 days';`,
        "MySQL": `SELECT *\nFROM orders\nWHERE status = 'pending'\n  AND order_date <= DATE_SUB(CURDATE(), INTERVAL 5 DAY);`,
        "SQLite": `SELECT *\nFROM orders\nWHERE status = 'pending'\n  AND order_date <= date('now', '-5 days');`,
        "SQL Server": `SELECT *\nFROM orders\nWHERE status = 'status'\n  AND order_date <= DATEADD(day, -5, GETDATE());`,
        "Oracle": `SELECT *\nFROM orders\nWHERE status = 'pending'\n  AND order_date <= SYSDATE - 5;`
      },
      explanation: [
        "Filters rows from the <strong>orders</strong> table.",
        "Verifies that the status string matches <code>'pending'</code>.",
        "Checks that the order date is older than 5 days prior to the current system date."
      ],
      optimization: [
        "Add a composite index on <code>(status, order_date)</code> to permit quick filtering of backlog orders."
      ]
    }
  };

  // Dynamic Rule-Based SQL Generator (Fallback parser if prompt is custom)
  function dynamicSQLCompile(inputText, dialect) {
    const text = inputText.toLowerCase().trim();
    
    // Clean string by removing punctuation
    const words = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").split(/\s+/);
    
    let selectFields = "*";
    let tableName = "table_name";
    let joinTable = "";
    let joinOn = "";
    let filters = [];
    let groupBy = "";
    let orderBy = "";
    let limit = "";

    // 1. Identify table names (Plurals / standard nouns)
    if (words.includes("users") || words.includes("user")) {
      tableName = "users";
    } else if (words.includes("customers") || words.includes("customer")) {
      tableName = "customers";
    } else if (words.includes("orders") || words.includes("order") || words.includes("purchases")) {
      tableName = "orders";
    } else if (words.includes("employees") || words.includes("employee")) {
      tableName = "employees";
    } else if (words.includes("products") || words.includes("product") || words.includes("items")) {
      tableName = "products";
    }

    // 2. Scan for aggregates
    if (words.includes("average") || words.includes("avg")) {
      if (words.includes("salary")) selectFields = "AVG(salary) AS average_salary";
      else if (words.includes("price")) selectFields = "AVG(price) AS average_price";
      else if (words.includes("amount")) selectFields = "AVG(amount) AS average_amount";
      else selectFields = "AVG(val) AS average_value";
    } else if (words.includes("count") || words.includes("number")) {
      selectFields = "COUNT(*) AS total_count";
    } else if (words.includes("sum") || words.includes("total")) {
      if (words.includes("revenue") || words.includes("sales")) selectFields = "SUM(revenue) AS total_revenue";
      else if (words.includes("amount")) selectFields = "SUM(amount) AS total_amount";
      else selectFields = "SUM(total) AS grand_total";
    }

    // 3. Check for specific filters
    // Price / Amount filter
    const moneyMatch = text.match(/(?:above|greater|more than|over|exceeding)\s+\$?(\d+)/i);
    if (moneyMatch) {
      const field = (tableName === "employees") ? "salary" : (tableName === "orders" ? "amount" : "price");
      filters.push(`${field} > ${moneyMatch[1]}`);
    }

    // Date filters
    const dateMatch = text.match(/last\s+(\d+)\s+days/i);
    if (dateMatch) {
      const days = dateMatch[1];
      let dateField = "created_at";
      if (tableName === "orders") dateField = "order_date";
      
      if (dialect === "PostgreSQL") {
        filters.push(`${dateField} >= CURRENT_DATE - INTERVAL '${days} days'`);
      } else if (dialect === "MySQL") {
        filters.push(`${dateField} >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)`);
      } else if (dialect === "SQLite") {
        filters.push(`${dateField} >= date('now', '-${days} days')`);
      } else if (dialect === "SQL Server") {
        filters.push(`${dateField} >= DATEADD(day, -${days}, GETDATE())`);
      } else {
        filters.push(`${dateField} >= SYSDATE - ${days}`);
      }
    }

    // Status filter
    const statusMatch = text.match(/status\s+(?:is|of|equals?)\s+['"]?([a-zA-Z]+)['"]?/i);
    if (statusMatch) {
      filters.push(`status = '${statusMatch[1]}'`);
    } else if (words.includes("pending")) {
      filters.push("status = 'pending'");
    } else if (words.includes("completed") || words.includes("active")) {
      const val = words.includes("completed") ? "completed" : "active";
      filters.push(`status = '${val}'`);
    }

    // 4. Check for Join hints
    if (words.includes("department") && tableName === "employees") {
      joinTable = "departments d";
      joinOn = "e.department_id = d.id";
      tableName = "employees e";
      if (selectFields === "*") {
        selectFields = "e.*, d.department_name";
      }
    } else if (words.includes("orders") && tableName === "customers") {
      joinTable = "orders o";
      joinOn = "c.customer_id = o.customer_id";
      tableName = "customers c";
    }

    // 5. Group by
    if (words.includes("department") && (words.includes("average") || words.includes("sum") || words.includes("count"))) {
      groupBy = "department_name";
      selectFields = "department_name, " + selectFields;
    } else if (words.includes("category")) {
      groupBy = "category_name";
      selectFields = "category_name, " + selectFields;
    }

    // 6. Order and limit
    if (words.includes("top") || words.includes("highest")) {
      const limitMatch = text.match(/(?:top|limit)\s+(\d+)/i);
      const limitVal = limitMatch ? limitMatch[1] : "10";
      
      const sortField = (selectFields.includes("total_revenue")) ? "total_revenue" : 
                        ((selectFields.includes("average_salary")) ? "average_salary" : "created_at");
      
      orderBy = `${sortField} DESC`;
      limit = limitVal;
    }

    // Build query output
    let sql = `SELECT ${selectFields}\nFROM ${tableName}`;
    if (joinTable && joinOn) {
      sql += `\nJOIN ${joinTable} ON ${joinOn}`;
    }
    if (filters.length > 0) {
      sql += `\nWHERE ` + filters.join('\n  AND ');
    }
    if (groupBy) {
      sql += `\nGROUP BY ${groupBy}`;
    }
    if (orderBy) {
      sql += `\nORDER BY ${orderBy}`;
    }
    if (limit) {
      if (dialect === "SQL Server") {
        sql = sql.replace("SELECT", `SELECT TOP ${limit}`);
      } else if (dialect === "Oracle") {
        sql = `SELECT * FROM (\n  ${sql.replace(/\n/g, '\n  ')}\n) WHERE ROWNUM <= ${limit};`;
      } else {
        sql += `\nLIMIT ${limit};`;
      }
    } else {
      sql += ";";
    }

    // Build generic descriptions
    const explanation = [
      `Retrieves columns/aggregations (<code>${selectFields.replace("SELECT ", "")}</code>) from the target primary source database table <strong>${tableName.split(' ')[0]}</strong>.`,
    ];
    if (joinTable) {
      explanation.push(`Performs an INNER JOIN link with the referenced table <strong>${joinTable.split(' ')[0]}</strong> using key correlations.`);
    }
    if (filters.length > 0) {
      explanation.push(`Applies logic conditionals (<strong>WHERE</strong>) filters matching user requests.`);
    }
    if (groupBy) {
      explanation.push(`Groups output arrays by the descriptive index parameters (<code>${groupBy}</code>).`);
    }

    const optimization = [
      `Configure custom relational database indexes on columns matching table criteria: <code>(${filters.map(f => f.split(' ')[0]).join(', ') || 'id'})</code> to increase data retrieval speeds.`,
      "Ensure query pagination structures (e.g. LIMIT / Row number gates) are placed to avoid buffer overflow memory operations on the server side."
    ];

    return { sql, explanation, optimization };
  }

  // --------------------------------------------------------------------------
  // 7. Core Workspace Interaction Handlers
  // --------------------------------------------------------------------------
  let selectedDialect = "PostgreSQL";
  const dialectBtns = document.querySelectorAll('.dialect-btn');
  const selectedDialectLabel = document.getElementById('selected-dialect-label');

  // Dialect selector chips click listener
  dialectBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      dialectBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedDialect = btn.getAttribute('data-dialect');
      if (selectedDialectLabel) {
        selectedDialectLabel.textContent = selectedDialect;
      }
      
      // If we have text in textarea, regenerate automatically for the new dialect!
      const currentInput = queryInput.value.trim();
      if (currentInput) {
        generateSQL(currentInput, selectedDialect);
      }
    });
  });

  const queryInput = document.getElementById('query-input');
  const clearInputBtn = document.getElementById('clear-input-btn');
  const charCount = document.getElementById('char-count');

  // Input area updates
  if (queryInput) {
    queryInput.addEventListener('input', () => {
      const len = queryInput.value.length;
      if (charCount) charCount.textContent = len;
      
      // Auto limit characters
      if (len > 500) {
        queryInput.value = queryInput.value.substring(0, 500);
        charCount.textContent = 500;
      }
    });
  }

  if (clearInputBtn && queryInput) {
    clearInputBtn.addEventListener('click', () => {
      queryInput.value = "";
      if (charCount) charCount.textContent = 0;
      resetOutputState();
      showToast("Inputs cleared.", "success");
    });
  }

  // Preset prompts click listeners
  const presetChips = document.querySelectorAll('.preset-chip');
  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      if (queryInput) {
        queryInput.value = chip.textContent;
        if (charCount) charCount.textContent = chip.textContent.length;
        generateSQL(chip.textContent, selectedDialect);
        // Scroll workspace output into view on mobile
        if (window.innerWidth < 1024) {
          document.getElementById('output-panel').scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // Generator Action Button
  const generateSqlBtn = document.getElementById('generate-sql-btn');
  if (generateSqlBtn) {
    generateSqlBtn.addEventListener('click', () => {
      const input = queryInput.value.trim();
      if (!input) {
        showToast("Please enter a natural language prompt first.", "error");
        return;
      }
      generateSQL(input, selectedDialect);
    });
  }

  // Compiler Execution Process
  const sqlOutputCode = document.getElementById('sql-output-code');
  const tabExplanation = document.getElementById('tab-explanation');
  const tabOptimization = document.getElementById('tab-optimization');
  const lineNumbers = document.getElementById('line-numbers');

  let currentGeneratedSQL = "";
  let currentGeneratedExplanation = [];
  let currentGeneratedOptimization = [];

  function resetOutputState() {
    currentGeneratedSQL = "";
    if (sqlOutputCode) {
      sqlOutputCode.innerHTML = '-- Click "Generate SQL Query" or type your description in the left panel to output SQL...';
    }
    if (lineNumbers) {
      lineNumbers.innerHTML = "<span>1</span>";
    }
    if (tabExplanation) {
      tabExplanation.innerHTML = `
        <div class="empty-tab-state">
          <i data-lucide="align-left"></i>
          <p>Line-by-line explanation will appear here once SQL is generated.</p>
        </div>`;
    }
    if (tabOptimization) {
      tabOptimization.innerHTML = `
        <div class="empty-tab-state">
          <i data-lucide="trending-up"></i>
          <p>Performance optimization tips and index suggestions will appear here once SQL is generated.</p>
        </div>`;
    }
    lucide.createIcons();
    updateSaveStarIcon(false);
  }

  function generateSQL(prompt, dialect) {
    if (!generateSqlBtn) return;
    
    // Set button loading state
    const originalText = generateSqlBtn.innerHTML;
    generateSqlBtn.innerHTML = `<i data-lucide="loader" class="spin-icon"></i><span>AI compiling SQL...</span>`;
    generateSqlBtn.disabled = true;
    lucide.createIcons();

    // Reset output panels to showing a loading state
    if (sqlOutputCode) {
      sqlOutputCode.innerHTML = `-- Compiling database commands using sentence2query engine...`;
    }
    if (lineNumbers) lineNumbers.innerHTML = "<span>1</span>";

    setTimeout(() => {
      // Find query in predefined dictionary (lowercased key matches)
      const cleanPrompt = prompt.toLowerCase().trim().replace(/[.?]$/, "");
      let result = null;
      
      // Try finding direct matches or keys that contain/are contained
      for (const [key, val] of Object.entries(compilerDatabase)) {
        if (cleanPrompt.includes(key) || key.includes(cleanPrompt)) {
          result = {
            sql: val.sql[dialect],
            explanation: val.explanation,
            optimization: val.optimization
          };
          break;
        }
      }

      // If not found in presets, run dynamic compiler
      if (!result) {
        const dynamicRes = dynamicSQLCompile(prompt, dialect);
        result = {
          sql: dynamicRes.sql,
          explanation: dynamicRes.explanation,
          optimization: dynamicRes.optimization
        };
      }

      currentGeneratedSQL = result.sql;
      currentGeneratedExplanation = result.explanation;
      currentGeneratedOptimization = result.optimization;

      // Animate Typing of Generated SQL code
      animateOutputSQL(result.sql);

      // Restore button text
      generateSqlBtn.innerHTML = originalText;
      generateSqlBtn.disabled = false;
      lucide.createIcons();

      // Add query to Local Storage history drawer list
      addToHistory(prompt, dialect, result.sql, result.explanation, result.optimization);
      
    }, 1200); // Simulated processing duration
  }

  function animateOutputSQL(sql) {
    if (!sqlOutputCode || !lineNumbers) return;

    sqlOutputCode.innerHTML = "";
    lineNumbers.innerHTML = "";
    
    const lines = sql.split('\n');
    let lineIdx = 0;

    function renderNextLine() {
      if (lineIdx < lines.length) {
        // Add Line number
        const numSpan = document.createElement('span');
        numSpan.textContent = lineIdx + 1;
        lineNumbers.appendChild(numSpan);

        // Add code text line
        const codeLine = document.createElement('div');
        codeLine.textContent = lines[lineIdx];
        sqlOutputCode.appendChild(codeLine);

        lineIdx++;
        
        // Highlight whole code block
        sqlOutputCode.innerHTML = highlightSQL(sqlOutputCode.textContent);
        
        setTimeout(renderNextLine, 30); // Quick incremental delay
      } else {
        // Typing finished, update tabs info panels
        updateExplanationPanel(currentGeneratedExplanation);
        updateOptimizationPanel(currentGeneratedOptimization);
        
        // Check if query is already starred
        const isStarred = isQueryStarred(currentGeneratedSQL);
        updateSaveStarIcon(isStarred);
      }
    }

    renderNextLine();
  }

  function updateExplanationPanel(exps) {
    if (!tabExplanation) return;
    
    let html = "<ul>";
    exps.forEach(exp => {
      html += `<li><i data-lucide="chevrons-right" style="width:1rem;height:1rem;color:var(--accent-cyan);display:inline-block;vertical-align:middle;margin-right:0.25rem;"></i><span>${exp}</span></li>`;
    });
    html += "</ul>";
    tabExplanation.innerHTML = html;
    lucide.createIcons();
  }

  function updateOptimizationPanel(opts) {
    if (!tabOptimization) return;

    let html = "<ul>";
    opts.forEach(opt => {
      html += `<li><i data-lucide="zap" style="width:1rem;height:1rem;color:var(--accent-purple);display:inline-block;vertical-align:middle;margin-right:0.25rem;"></i><span>${opt}</span></li>`;
    });
    html += "</ul>";
    tabOptimization.innerHTML = html;
    lucide.createIcons();
  }

  // --------------------------------------------------------------------------
  // 8. Tabs toggle under Output Panel
  // --------------------------------------------------------------------------
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetTab = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
      });

      const activePane = document.getElementById(`tab-${targetTab}`);
      if (activePane) activePane.classList.add('active');
    });
  });

  // --------------------------------------------------------------------------
  // 9. Toast System
  // --------------------------------------------------------------------------
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'success') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconName = type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-triangle' : 'info');
    
    toast.innerHTML = `
      <i data-lucide="${iconName}" class="toast-icon"></i>
      <span class="toast-message">${message}</span>
    `;

    toastContainer.appendChild(toast);
    lucide.createIcons();

    // Animate removal after delay
    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3500);
  }

  // --------------------------------------------------------------------------
  // 10. Copy, Download, Star, and Fullscreen Editor Actions
  // --------------------------------------------------------------------------
  const copyQueryBtn = document.getElementById('copy-query-btn');
  const downloadQueryBtn = document.getElementById('download-query-btn');
  const saveQueryBtn = document.getElementById('save-query-btn');
  const fullscreenEditorBtn = document.getElementById('fullscreen-editor-btn');
  const outputPanel = document.getElementById('output-panel');

  if (copyQueryBtn) {
    copyQueryBtn.addEventListener('click', () => {
      if (!currentGeneratedSQL) {
        showToast("No query compiled to copy.", "error");
        return;
      }
      navigator.clipboard.writeText(currentGeneratedSQL).then(() => {
        showToast("SQL query copied to clipboard!", "success");
      }).catch(err => {
        showToast("Failed to copy text.", "error");
      });
    });
  }

  if (downloadQueryBtn) {
    downloadQueryBtn.addEventListener('click', () => {
      if (!currentGeneratedSQL) {
        showToast("No query compiled to download.", "error");
        return;
      }
      const blob = new Blob([currentGeneratedSQL], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `query-${selectedDialect.toLowerCase().replace(/\s+/g, '-')}.sql`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("SQL script downloaded successfully.", "success");
    });
  }

  if (saveQueryBtn) {
    saveQueryBtn.addEventListener('click', () => {
      if (!currentGeneratedSQL) {
        showToast("Generate a query first before saving.", "error");
        return;
      }
      const isStarredNow = toggleSaveQuery({
        prompt: queryInput.value,
        dialect: selectedDialect,
        sql: currentGeneratedSQL,
        explanation: currentGeneratedExplanation,
        optimization: currentGeneratedOptimization
      });
      
      updateSaveStarIcon(isStarredNow);
      if (isStarredNow) {
        showToast("Query saved to starred drawer repository.", "success");
      } else {
        showToast("Query removed from saved starred repository.", "success");
      }
    });
  }

  function updateSaveStarIcon(isStarred) {
    if (!saveQueryBtn) return;
    const icon = saveQueryBtn.querySelector('i');
    if (isStarred) {
      saveQueryBtn.classList.add('active');
      icon.setAttribute('data-lucide', 'star-off');
      icon.style.fill = "var(--accent-cyan)";
    } else {
      saveQueryBtn.classList.remove('active');
      icon.setAttribute('data-lucide', 'star');
      icon.style.fill = "none";
    }
    lucide.createIcons();
  }

  if (fullscreenEditorBtn && outputPanel) {
    fullscreenEditorBtn.addEventListener('click', () => {
      outputPanel.classList.toggle('fullscreen');
      const icon = fullscreenEditorBtn.querySelector('i');
      if (outputPanel.classList.contains('fullscreen')) {
        icon.setAttribute('data-lucide', 'minimize-2');
        showToast("Fullscreen mode active. Press ESC or click minimize to return.", "success");
      } else {
        icon.setAttribute('data-lucide', 'maximize-2');
      }
      lucide.createIcons();
    });

    // Close fullscreen with Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && outputPanel.classList.contains('fullscreen')) {
        outputPanel.classList.remove('fullscreen');
        const icon = fullscreenEditorBtn.querySelector('i');
        icon.setAttribute('data-lucide', 'maximize-2');
        lucide.createIcons();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 11. Local Storage query cache logic (History & Starred list drawer)
  // --------------------------------------------------------------------------
  const historyQueriesList = document.getElementById('history-queries-list');
  const savedQueriesList = document.getElementById('saved-queries-list');
  const historyDrawerBtn = document.getElementById('history-drawer-btn');
  const historyDrawer = document.getElementById('history-drawer');
  const historyDrawerOverlay = document.getElementById('history-drawer-overlay');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const clearHistoryBtn = document.getElementById('clear-history-btn');

  // Toggle Drawer open/close
  if (historyDrawerBtn && historyDrawer && historyDrawerOverlay) {
    historyDrawerBtn.addEventListener('click', () => {
      historyDrawer.classList.add('active');
      historyDrawerOverlay.classList.add('active');
      renderHistoryList();
      renderSavedList();
    });
  }

  const closeDrawer = () => {
    if (historyDrawer && historyDrawerOverlay) {
      historyDrawer.classList.remove('active');
      historyDrawerOverlay.classList.remove('active');
    }
  };

  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
  if (historyDrawerOverlay) historyDrawerOverlay.addEventListener('click', closeDrawer);

  // Toggle Drawer tabs
  const drawerTabBtns = document.querySelectorAll('.drawer-tab-btn');
  drawerTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      drawerTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetPane = btn.getAttribute('data-drawer-tab');
      document.querySelectorAll('.drawer-pane').forEach(pane => {
        pane.classList.remove('active');
      });
      document.getElementById(`drawer-pane-${targetPane}`).classList.add('active');
    });
  });

  // Local storage lists fetches
  function getHistory() {
    return JSON.parse(localStorage.getItem('s2q_history') || '[]');
  }

  function getSaved() {
    return JSON.parse(localStorage.getItem('s2q_saved') || '[]');
  }

  function addToHistory(prompt, dialect, sql, explanation, optimization) {
    let history = getHistory();
    // Remove if query text already exists to avoid clutter
    history = history.filter(item => item.sql !== sql);
    
    // Add to top of list
    history.unshift({
      prompt,
      dialect,
      sql,
      explanation,
      optimization,
      timestamp: Date.now()
    });

    // Limit history count to 30
    if (history.length > 30) history.pop();

    localStorage.setItem('s2q_history', JSON.stringify(history));
  }

  function toggleSaveQuery(queryObj) {
    let saved = getSaved();
    const index = saved.findIndex(item => item.sql === queryObj.sql);
    let isStarred = false;

    if (index > -1) {
      // Remove it
      saved.splice(index, 1);
    } else {
      // Add it
      saved.unshift(queryObj);
      isStarred = true;
    }

    localStorage.setItem('s2q_saved', JSON.stringify(saved));
    return isStarred;
  }

  function isQueryStarred(sql) {
    const saved = getSaved();
    return saved.some(item => item.sql === sql);
  }

  function deleteHistoryItem(sql, e) {
    if (e) e.stopPropagation();
    let history = getHistory();
    history = history.filter(item => item.sql !== sql);
    localStorage.setItem('s2q_history', JSON.stringify(history));
    renderHistoryList();
    showToast("Query removed from history.", "success");
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      if (confirm("Are you sure you want to clear your query history?")) {
        localStorage.setItem('s2q_history', '[]');
        renderHistoryList();
        showToast("Query history cleared.", "success");
      }
    });
  }

  function loadQueryFromCache(item) {
    if (queryInput) {
      queryInput.value = item.prompt;
      if (charCount) charCount.textContent = item.prompt.length;
    }
    
    // Set active dialect tab
    dialectBtns.forEach(btn => {
      if (btn.getAttribute('data-dialect') === item.dialect) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    selectedDialect = item.dialect;
    if (selectedDialectLabel) selectedDialectLabel.textContent = selectedDialect;

    // Load SQL code and explanations directly
    currentGeneratedSQL = item.sql;
    currentGeneratedExplanation = item.explanation;
    currentGeneratedOptimization = item.optimization;

    animateOutputSQL(item.sql);
    closeDrawer();
    
    // Scroll editor to view
    document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
  }

  function renderHistoryList() {
    if (!historyQueriesList) return;
    const history = getHistory();
    
    if (history.length === 0) {
      historyQueriesList.innerHTML = `
        <div class="empty-drawer-state">
          <i data-lucide="history"></i>
          <p>No queries in history yet.</p>
        </div>`;
      lucide.createIcons();
      return;
    }

    historyQueriesList.innerHTML = "";
    history.forEach(item => {
      const card = document.createElement('div');
      card.className = "query-card";
      card.innerHTML = `
        <div class="query-card-header">
          <span class="card-dialect">${item.dialect}</span>
          <button class="card-action delete-card-btn" title="Remove from history">
            <i data-lucide="trash-2" style="width:0.85rem;height:0.85rem;"></i>
          </button>
        </div>
        <div class="query-card-text">${escapeHtml(item.prompt)}</div>
        <div class="query-card-code">${escapeHtml(item.sql.split('\n')[0])}...</div>
      `;

      card.addEventListener('click', () => loadQueryFromCache(item));
      
      const delBtn = card.querySelector('.delete-card-btn');
      delBtn.addEventListener('click', (e) => deleteHistoryItem(item.sql, e));
      
      historyQueriesList.appendChild(card);
    });

    lucide.createIcons();
  }

  function renderSavedList() {
    if (!savedQueriesList) return;
    const saved = getSaved();
    
    if (saved.length === 0) {
      savedQueriesList.innerHTML = `
        <div class="empty-drawer-state">
          <i data-lucide="star"></i>
          <p>Save important queries to quickly access them later.</p>
        </div>`;
      lucide.createIcons();
      return;
    }

    savedQueriesList.innerHTML = "";
    saved.forEach(item => {
      const card = document.createElement('div');
      card.className = "query-card";
      card.innerHTML = `
        <div class="query-card-header">
          <span class="card-dialect">${item.dialect}</span>
          <button class="card-action unsave-card-btn" title="Unstar query" style="color:var(--accent-cyan);">
            <i data-lucide="star" style="width:0.85rem;height:0.85rem;fill:var(--accent-cyan);"></i>
          </button>
        </div>
        <div class="query-card-text">${escapeHtml(item.prompt)}</div>
        <div class="query-card-code">${escapeHtml(item.sql.split('\n')[0])}...</div>
      `;

      card.addEventListener('click', () => loadQueryFromCache(item));
      
      const starBtn = card.querySelector('.unsave-card-btn');
      starBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSaveQuery(item);
        renderSavedList();
        // If the query currently active is the one we unstarred, update active star icon
        if (currentGeneratedSQL === item.sql) {
          updateSaveStarIcon(false);
        }
        showToast("Query removed from saved.", "success");
      });

      savedQueriesList.appendChild(card);
    });

    lucide.createIcons();
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // --------------------------------------------------------------------------
  // 12. Stats Counters Scroll-Trigger Animation
  // --------------------------------------------------------------------------
  const statNumbers = document.querySelectorAll('.stat-number');
  
  const animateCounter = (el) => {
    const target = parseFloat(el.getAttribute('data-target'));
    const isFloat = el.getAttribute('data-target').includes('.');
    const duration = 1500; // Animation duration in milliseconds
    const start = 0;
    let startTime = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      let currentVal = progress * (target - start) + start;
      
      if (isFloat) {
        el.textContent = currentVal.toFixed(1) + "%";
      } else {
        // Format integer with commas
        el.textContent = Math.floor(currentVal).toLocaleString() + (target > 100 && target < 1000 ? "+" : (target <= 150 ? "+" : "+"));
      }

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        // Guarantee exact final value layout
        if (isFloat) {
          el.textContent = target.toFixed(1) + "%";
        } else {
          el.textContent = target.toLocaleString() + (target > 1000 ? "+" : "+");
        }
      }
    };

    window.requestAnimationFrame(step);
  };

  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(num => {
    statsObserver.observe(num);
  });

  // --------------------------------------------------------------------------
  // 13. Pricing Annual / Monthly Billing Toggle
  // --------------------------------------------------------------------------
  const billingToggle = document.getElementById('billing-toggle');
  const labelMonthly = document.getElementById('label-monthly');
  const labelYearly = document.getElementById('label-yearly');
  const pricePro = document.getElementById('price-pro');

  if (billingToggle) {
    billingToggle.addEventListener('click', () => {
      billingToggle.classList.toggle('active');
      
      const isYearly = billingToggle.classList.contains('active');
      
      if (isYearly) {
        labelMonthly.classList.remove('active');
        labelYearly.classList.add('active');
        animatePriceChange(pricePro, 39);
      } else {
        labelMonthly.classList.add('active');
        labelYearly.classList.remove('active');
        animatePriceChange(pricePro, 49);
      }
    });
  }

  function animatePriceChange(element, targetPrice) {
    if (!element) return;
    element.style.opacity = 0;
    element.style.transform = "translateY(-10px)";
    
    setTimeout(() => {
      element.textContent = targetPrice;
      element.style.opacity = 1;
      element.style.transform = "translateY(0)";
    }, 150);
  }

  // --------------------------------------------------------------------------
  // 14. Demo Walkthrough Video Modal simulator
  // --------------------------------------------------------------------------
  const watchDemoBtn = document.getElementById('watch-demo-btn');
  const demoModalOverlay = document.getElementById('demo-modal-overlay');
  const closeDemoModal = document.getElementById('close-demo-modal');
  const videoSlidesContainer = document.getElementById('video-slides-container');
  const videoProgressFill = document.getElementById('video-progress-fill');
  const btnVideoPlayToggle = document.getElementById('btn-video-play-toggle');
  const iconVideoPlayToggle = document.getElementById('icon-video-play-toggle');
  const videoTimeDisplay = document.getElementById('video-time-display');
  const videoPlayStateOverlay = document.getElementById('video-play-state');

  let videoPlaying = false;
  let videoDuration = 15; // seconds
  let videoCurrentTime = 0;
  let videoInterval = null;

  if (watchDemoBtn && demoModalOverlay && closeDemoModal) {
    watchDemoBtn.addEventListener('click', () => {
      demoModalOverlay.classList.add('active');
      resetVideoState();
    });

    const closeModal = () => {
      demoModalOverlay.classList.remove('active');
      pauseVideo();
    };

    closeDemoModal.addEventListener('click', closeModal);
    demoModalOverlay.addEventListener('click', (e) => {
      if (e.target === demoModalOverlay) closeModal();
    });
  }

  if (videoPlayStateOverlay) {
    videoPlayStateOverlay.addEventListener('click', () => {
      playVideo();
    });
  }

  if (btnVideoPlayToggle) {
    btnVideoPlayToggle.addEventListener('click', () => {
      if (videoPlaying) {
        pauseVideo();
      } else {
        playVideo();
      }
    });
  }

  function resetVideoState() {
    videoCurrentTime = 0;
    videoProgressFill.style.width = "0%";
    videoTimeDisplay.textContent = `0:00 / 0:${videoDuration}`;
    videoPlayStateOverlay.style.opacity = 1;
    videoPlayStateOverlay.style.pointerEvents = "all";
    
    // Reset active slide
    const slides = videoSlidesContainer.querySelectorAll('.slide');
    slides.forEach((s, idx) => {
      if (idx === 0) s.classList.add('active');
      else s.classList.remove('active');
    });

    pauseVideo();
  }

  function playVideo() {
    videoPlaying = true;
    videoPlayStateOverlay.style.opacity = 0;
    videoPlayStateOverlay.style.pointerEvents = "none";
    iconVideoPlayToggle.setAttribute('data-lucide', 'pause');
    lucide.createIcons();

    if (videoInterval) clearInterval(videoInterval);

    videoInterval = setInterval(() => {
      videoCurrentTime += 0.1;
      
      if (videoCurrentTime >= videoDuration) {
        videoCurrentTime = videoDuration;
        clearInterval(videoInterval);
        pauseVideo();
        resetVideoState();
        return;
      }

      // Update progress fill
      const percent = (videoCurrentTime / videoDuration) * 100;
      videoProgressFill.style.width = `${percent}%`;

      // Update time display label
      const seconds = Math.floor(videoCurrentTime);
      videoTimeDisplay.textContent = `0:${seconds < 10 ? '0' + seconds : seconds} / 0:${videoDuration}`;

      // Manage slide transitions based on progress
      const slides = videoSlidesContainer.querySelectorAll('.slide');
      if (videoCurrentTime < 5) {
        // Slide 1
        slides[0].classList.add('active');
        slides[1].classList.remove('active');
        slides[2].classList.remove('active');
      } else if (videoCurrentTime >= 5 && videoCurrentTime < 10) {
        // Slide 2
        slides[0].classList.remove('active');
        slides[1].classList.add('active');
        slides[2].classList.remove('active');
      } else {
        // Slide 3
        slides[0].classList.remove('active');
        slides[1].classList.remove('active');
        slides[2].classList.add('active');
      }

    }, 100);
  }

  function pauseVideo() {
    videoPlaying = false;
    iconVideoPlayToggle.setAttribute('data-lucide', 'play');
    lucide.createIcons();
    if (videoInterval) clearInterval(videoInterval);
  }

  // --------------------------------------------------------------------------
  // 15. Premium Button Ripple Animations
  // --------------------------------------------------------------------------
  const rippleBtns = document.querySelectorAll('.btn-ripple');
  rippleBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
      let x = e.clientX - e.target.getBoundingClientRect().left;
      let y = e.clientY - e.target.getBoundingClientRect().top;
      
      let ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      
      this.appendChild(ripple);
      
      ripple.addEventListener('animationend', () => {
        ripple.remove();
      });
    });
  });

});
